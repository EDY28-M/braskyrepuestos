/**
 * API de demostración para producción.
 *
 * Reutiliza exactamente el emulador local (demo/server.mjs) pero sin Vite:
 * se ejecuta como servicio systemd en 127.0.0.1 y nginx le reenvía /api/*.
 * Los datos viven en memoria (se reinician con el servicio) y no se conecta
 * a ningún backend real ni a la base de datos de ORC.
 */
import { createServer } from 'node:http';
import { getDemoCredentials, createDemoApi } from '../demo/server.mjs';

const PORT = Number(process.env.BRASKY_DEMO_API_PORT || 8090);
const HOST = process.env.BRASKY_DEMO_API_HOST || '127.0.0.1';
const DATA_DIR = process.env.BRASKY_DEMO_DATA_DIR || '.demo';
const MAX_BODY_BYTES = 32 * 1024 * 1024;

const credentials = getDemoCredentials(DATA_DIR);
const handle = createDemoApi(credentials);

// Cabeceras que no deben reenviarse al Request interno (las gestiona undici).
const SKIP_HEADERS = new Set(['host', 'connection', 'content-length', 'transfer-encoding', 'upgrade', 'accept-encoding']);

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Solicitud demasiado grande'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function reply(res, status, body, contentType = 'application/json; charset=utf-8') {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

const server = createServer(async (req, res) => {
  const started = Date.now();
  const url = req.url || '/';
  const pathname = url.split('?')[0];

  // Este proceso solo atiende la API; los archivos estáticos los sirve nginx.
  if (!pathname.startsWith('/api/')) {
    reply(res, 404, JSON.stringify({ message: 'Solo /api/* está disponible en este servicio.' }));
    return;
  }

  // El modo demo local exponía las credenciales por GET /api/demo/access.
  // En producción queda deshabilitado para no publicar las contraseñas.
  if (pathname === '/api/demo/access') {
    reply(res, 404, JSON.stringify({ message: 'Endpoint no disponible en producción.' }));
    return;
  }

  try {
    const method = req.method || 'GET';
    const body = ['GET', 'HEAD'].includes(method) ? undefined : await readBody(req);

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (!value || SKIP_HEADERS.has(key)) continue;
      headers.set(key, Array.isArray(value) ? value.join(',') : value);
    }

    const request = new Request(`http://${req.headers.host || 'localhost'}${url}`, { method, headers, body });
    const response = await handle(request);

    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.end(Buffer.from(await response.arrayBuffer()));

    console.log(`${method} ${pathname} -> ${response.status} (${Date.now() - started}ms)`);
  } catch (error) {
    if (error?.statusCode === 413) {
      reply(res, 413, JSON.stringify({ message: 'Archivo demasiado grande (máximo 32 MB).' }));
      return;
    }
    console.error('Error no controlado en la API demo:', error);
    reply(res, 500, JSON.stringify({ message: 'Error en la API de demostración.' }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[brasky-demo-api] escuchando en http://${HOST}:${PORT} · datos en ${DATA_DIR}`);
});

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    console.log(`[brasky-demo-api] ${signal} recibido, cerrando…`);
    server.close(() => process.exit(0));
  });
}
