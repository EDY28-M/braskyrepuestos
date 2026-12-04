// Local verification only: static build + public SSR + existing read-only API.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const root = process.env.SEO_DIST_DIR || path.resolve('dist')
const mime = { '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff': 'font/woff', '.woff2': 'font/woff2', '.json': 'application/json' }
function proxy(request, response, port) {
  const upstream = http.request({ hostname: '127.0.0.1', port, path: request.url, method: request.method, headers: request.headers }, result => { response.writeHead(result.statusCode, result.headers); result.pipe(response) })
  upstream.on('error', () => { response.writeHead(502); response.end() })
  request.pipe(upstream)
}
http.createServer((request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1')
  if (url.pathname.startsWith('/api/')) { proxy(request, response, 5080); return }
  const privatePage = /^\/(admin|vendedor|login)(\/|$)/.test(url.pathname)
  if (privatePage || /^\/(assets|images|brand|Bancos)\//.test(url.pathname) || ['/manifest.json', '/service-worker.js'].includes(url.pathname)) {
    const file = privatePage ? path.join(root, 'private-index.html') : path.resolve(root, '.' + decodeURIComponent(url.pathname))
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { response.writeHead(404); response.end(); return }
    response.writeHead(200, { 'content-type': privatePage ? 'text/html' : mime[path.extname(file)] || 'application/octet-stream' })
    fs.createReadStream(file).pipe(response)
    return
  }
  proxy(request, response, Number(process.env.SEO_PREVIEW_UPSTREAM || 8790))
}).listen(Number(process.env.SEO_PREVIEW_PORT || 5185), '127.0.0.1', () => console.log('Local SEO preview ready'))
