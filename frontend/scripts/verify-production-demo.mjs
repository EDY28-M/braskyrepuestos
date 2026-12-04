/**
 * Verificación end-to-end del despliegue de producción con la API de demostración.
 *
 * Uso: node scripts/verify-production-demo.mjs
 * Requiere: Chromium de Playwright instalado y la API demo activa en :8090.
 */
import { chromium } from '@playwright/test';

const BASE = process.env.BRASKY_VERIFY_URL || 'http://127.0.0.1:8081';
const ADMIN = { username: 'admin.demo', password: process.env.BRASKY_DEMO_ADMIN_PASSWORD || 'Bk!7WmajYnW5M-77' };
const SELLER = { username: 'vendedor.demo', password: process.env.BRASKY_DEMO_SELLER_PASSWORD || 'Bk!QUx15VrWGgwH7' };

const results = [];
const external = new Set();
const check = (name, ok, extra = '') => {
  results.push({ name, ok });
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${extra ? ` — ${extra}` : ''}`);
};

const waitText = (page, min = 60, timeout = 20000) =>
  page.waitForFunction((n) => document.body.innerText.trim().length > n, min, { timeout });

const browser = await chromium.launch({ headless: true });

try {
  // 1. Panel de administración
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const track = (p) => p.on('request', (r) => {
    if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) external.add(r.url());
  });
  track(page);

  const loginResp = await page.goto(`${BASE}/admin/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('#usuario').waitFor();
  check('GET /admin/login', loginResp?.status() === 200, `HTTP ${loginResp?.status()}`);

  await page.locator('#usuario').fill(ADMIN.username);
  await page.locator('#password').fill(ADMIN.password);
  await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();
  await page.waitForURL('**/admin/productos', { timeout: 30000 });
  await page.getByRole('heading', { name: 'Productos', exact: true }).waitFor();
  await waitText(page, 200);
  const rows = await page.locator('tbody tr').count();
  check('Login admin -> /admin/productos', rows > 0, `${rows} productos listados`);
  check('Badge "Demo" visible', await page.getByText('Demo', { exact: true }).first().isVisible());

  const routes = [
    ['/admin/resumen', /Resumen|Vista general/i],
    ['/admin/productos/crear', /Crear Producto/i],
    ['/admin/categorias', /Categorías/i],
    ['/admin/nombre-marca', /Marcas/i],
    ['/admin/usuarios', /Usuarios/i],
    ['/admin/personalizacion', /Personalización/i],
    ['/admin/productos/destacados', /Disponibles|Destacados/i],
  ];
  for (const [route, re] of routes) {
    const resp = await page.goto(`${BASE}${route}`, { waitUntil: 'domcontentloaded' });
    await page.locator('main').waitFor();
    await waitText(page, 80);
    const body = await page.locator('main').innerText();
    const ok = resp?.status() === 200 && !page.url().includes('/admin/login') && re.test(body);
    check(`Módulo ${route}`, ok, page.url().includes('/admin/login') ? 'redirigió al login' : '');
  }

  await page.goto(`${BASE}/admin/usuarios`, { waitUntil: 'domcontentloaded' });
  await page.getByText('admin.demo').first().waitFor({ timeout: 20000 });
  check('Usuario admin.demo en listado', true);

  // 2. Recuperación de contraseña con el buzón de la demo
  await page.goto(`${BASE}/admin/forgot-password`, { waitUntil: 'domcontentloaded' });
  await page.locator('#email').waitFor();
  await page.locator('#email').fill('admin@brasky.example');
  await page.getByRole('button', { name: 'Enviar instrucciones' }).click();
  const demoLink = page.getByRole('link', { name: /buzón demo/i });
  await demoLink.waitFor({ timeout: 10000 }).catch(() => {});
  check('Enlace de buzón demo disponible', (await demoLink.count()) > 0);

  // 3. Sesión de vendedor (contexto separado: no comparte la sesión del admin)
  const sellerContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const sellerPage = await sellerContext.newPage();
  track(sellerPage);
  await sellerPage.goto(`${BASE}/admin/login`, { waitUntil: 'domcontentloaded' });
  await sellerPage.locator('#usuario').fill(SELLER.username);
  await sellerPage.locator('#password').fill(SELLER.password);
  await sellerPage.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();
  await sellerPage.waitForURL('**/vendedor/productos', { timeout: 30000 });
  await waitText(sellerPage, 100);
  check('Login vendedor -> /vendedor/productos', /Productos/i.test(await sellerPage.locator('main').innerText()));
  await sellerContext.close();

  // 4. API y superficie de seguridad
  const ping = await fetch(`${BASE}/api/auth/ping`).then((r) => r.json()).catch(() => null);
  check('API /api/auth/ping', ping?.status === 'ok', JSON.stringify(ping));
  const access = await fetch(`${BASE}/api/demo/access`);
  check('/api/demo/access bloqueado', access.status === 404, `HTTP ${access.status}`);
  const loginBad = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'x', password: 'x' }),
  });
  check('Login inválido -> 401', loginBad.status === 401, `HTTP ${loginBad.status}`);

  // 4b. Contexto NO seguro: HTTP por IP pública (donde crypto.randomUUID no existe).
  // Es el navegador real del usuario; el login debe funcionar igualmente.
  const insecureBase = process.env.BRASKY_VERIFY_INSECURE_URL || 'http://173.249.205.5:8081';
  const insecureContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const insecurePage = await insecureContext.newPage();
  await insecurePage.goto(`${insecureBase}/admin/login`, { waitUntil: 'domcontentloaded' });
  const secureState = await insecurePage.evaluate(() => ({
    secure: window.isSecureContext,
    hasRandomUUID: typeof crypto.randomUUID === 'function',
  }));
  await insecurePage.locator('#usuario').fill(ADMIN.username);
  await insecurePage.locator('#password').fill(ADMIN.password);
  await insecurePage.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();
  let insecureLogin = true;
  try {
    await insecurePage.waitForURL('**/admin/productos', { timeout: 30000 });
    await insecurePage.getByRole('heading', { name: 'Productos', exact: true }).waitFor();
  } catch {
    insecureLogin = false;
  }
  const insecureError = insecureLogin ? '' : (await insecurePage.locator('[role="alert"]').innerText().catch(() => 'sin alerta'));
  check(
    'Login en contexto no seguro (HTTP por IP)',
    insecureLogin && secureState.secure === false,
    `isSecureContext=${secureState.secure}, crypto.randomUUID=${secureState.hasRandomUUID}${insecureError ? `, error: ${insecureError}` : ''}`,
  );
  await insecureContext.close();

  // 5. Web pública (misma pestaña, ya autenticada)
  const homeResp = await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await waitText(page, 300);
  check('Home pública', homeResp?.status() === 200 && (await page.title()).includes('BRAKSY'), await page.title());
  await page.goto(`${BASE}/repuestos`, { waitUntil: 'domcontentloaded' });
  await waitText(page, 300);
  const shopText = await page.locator('body').innerText();
  check('Catálogo público /repuestos', /productos/i.test(shopText), `${shopText.length} chars`);

  // 6. Sin tráfico hacia ORC ni a hosts externos
  const orc = [...external].filter((u) => u.includes('5095') || u.includes('orcinversiones'));
  check('Sin peticiones a ORC/5095', orc.length === 0, orc.join(', '));
  if (external.size) console.log('Peticiones externas:', [...external].slice(0, 10));

  await page.goto(`${BASE}/admin/productos`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Productos', exact: true }).waitFor();
  await page.screenshot({ path: '/root/proyectos/Brasky/docs/screenshots/production-demo-admin.png' });
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\nRESUMEN: ${results.length - failed.length}/${results.length} OK`);
if (failed.length) {
  console.log('Fallos:', failed.map((r) => r.name).join(', '));
  process.exitCode = 1;
}
