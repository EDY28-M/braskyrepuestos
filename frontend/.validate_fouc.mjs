import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const PROD = process.env.PROD_URL || 'http://127.0.0.1:4178';
const DEMO = process.env.DEMO_URL || 'http://127.0.0.1:5179';
const OUT = process.env.OUT_DIR || '/tmp/fouc-validation';
fs.mkdirSync(OUT, { recursive: true });

const creds = JSON.parse(fs.readFileSync('.demo/credentials.json', 'utf8')).accounts;
const admin = creds.find((a) => a.username === 'admin.demo');

const results = [];
let failures = 0;

function parseColor(value) {
  const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(value || '');
  if (!m) return null;
  const alpha = m[4] === undefined ? 1 : parseFloat(m[4]);
  if (alpha === 0) return { transparent: true, lum: null, hex: 'transparent' };
  const [r, g, b] = [+m[1], +m[2], +m[3]];
  return {
    transparent: false,
    lum: 0.2126 * r + 0.7152 * g + 0.0722 * b,
    hex: '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''),
  };
}

function effectiveLayers(sample) {
  const layers = [];
  let current = null;
  for (const key of ['html', 'body', 'root', 'child']) {
    const parsed = parseColor(sample[key]);
    if (parsed && !parsed.transparent) current = parsed;
    layers.push({ key, color: current });
  }
  return layers;
}

function analyze(label, samples, expectation) {
  const problems = [];
  const seen = new Set();
  for (const sample of samples) {
    for (const layer of effectiveLayers(sample)) {
      if (!layer.color) continue;
      const bad = expectation === 'light' ? layer.color.lum < 180 : layer.color.lum > 80;
      if (bad) {
        const key = `${layer.key}:${layer.color.hex}`;
        if (!seen.has(key)) {
          seen.add(key);
          problems.push({ at: sample.t, layer: layer.key, color: layer.color.hex, lum: Math.round(layer.color.lum) });
        }
      }
    }
  }
  const ok = problems.length === 0;
  if (!ok) failures++;
  results.push({ test: label, expectation, samples: samples.length, ok, problems: problems.slice(0, 8) });
  return ok;
}

async function installRecorder(page) {
  await page.addInitScript(() => {
    const get = (el) => (el ? getComputedStyle(el).backgroundColor : null);
    window.__bgSamples = [];
    function tick() {
      const root = document.getElementById('root');
      window.__bgSamples.push({
        t: Math.round(performance.now() * 10) / 10,
        html: get(document.documentElement),
        body: get(document.body),
        root: get(root),
        child: get(root?.firstElementChild),
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    window.__resetBg = () => { window.__bgSamples = []; };
  });
}

const collect = (page) => page.evaluate(() => window.__bgSamples);
const reset = (page) => page.evaluate(() => window.__resetBg && window.__resetBg());

function routeSnapshot(page) {
  return page.evaluate(() => {
    const root = document.getElementById('root');
    const bg = (el) => (el ? getComputedStyle(el).backgroundColor : null);
    return {
      path: location.pathname,
      dataSurface: document.documentElement.getAttribute('data-surface'),
      computedColorScheme: getComputedStyle(document.documentElement).colorScheme,
      themeColor: document.querySelector('meta[name="theme-color"]')?.content,
      htmlBg: bg(document.documentElement),
      bodyBg: bg(document.body),
      rootBg: bg(root),
      childBg: bg(root?.firstElementChild),
    };
  });
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send('Network.enable');
await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
await installRecorder(page);

async function fullLoad(base, urlPath, expectation, label, settle = 2500) {
  await page.goto(base + urlPath, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(settle);
  const samples = await collect(page);
  const snap = await routeSnapshot(page);
  const ok = analyze(label, samples, expectation);
  results.push({ test: `${label} :: snapshot`, snapshot: snap });
  if (snap.dataSurface !== expectation) {
    failures++;
    results.push({ test: `surface attr ${label}`, ok: false, expected: expectation, actual: snap.dataSurface });
  }
  return { ok, samples, snap };
}

// ---------- 1. Production build: cold full reloads ----------
const LIGHT_ROUTES = ['/admin/login', '/admin/forgot-password', '/admin/reset-password'];
for (const route of LIGHT_ROUTES) {
  await fullLoad(PROD, route, 'light', `prod reload light ${route}`);
}
const PUBLIC_ROUTES = ['/', '/repuestos', '/nosotros', '/envios-provincias', '/contacto'];
for (const route of PUBLIC_ROUTES) {
  await fullLoad(PROD, route, 'dark', `prod reload dark ${route}`);
}
await page.goto(PROD + '/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(OUT, 'prod-public-home.png') });
await page.goto(PROD + '/admin/login', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#usuario', { timeout: 15000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: path.join(OUT, 'prod-login.png') });

// ---------- 2. Production build: slow 3G cold reloads ----------
await cdp.send('Network.emulateNetworkConditions', {
  offline: false,
  latency: 300,
  downloadThroughput: Math.round((600 * 1024) / 8),
  uploadThroughput: Math.round((600 * 1024) / 8),
  connectionType: 'cellular3g',
});
await fullLoad(PROD, '/admin/login', 'light', 'slow3g light /admin/login', 7000);
await fullLoad(PROD, '/', 'dark', 'slow3g dark /', 8000);
await cdp.send('Network.emulateNetworkConditions', {
  offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'none',
});

// ---------- 3. Demo build: login + every admin module as cold reload ----------
await page.goto(DEMO + '/admin/login', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#usuario', { timeout: 20000 });
await page.fill('#usuario', admin.username);
await page.fill('#password', admin.password);
await page.click('button[type="submit"]');
await page.waitForURL(/\/admin\/(productos|resumen)/, { timeout: 25000 });
await page.waitForTimeout(1500);

const ADMIN_ROUTES = [
  '/admin/resumen',
  '/admin/productos',
  '/admin/productos/destacados',
  '/admin/productos/crear',
  '/admin/categorias',
  '/admin/nombre-marca',
  '/admin/usuarios',
  '/admin/personalizacion',
];
for (const route of ADMIN_ROUTES) {
  await fullLoad(DEMO, route, 'light', `demo reload light ${route}`, 3000);
}
await page.screenshot({ path: path.join(OUT, 'demo-admin-products.png') });

// ---------- 4. SPA navigation admin -> admin (sidebar links) ----------
await page.goto(DEMO + '/admin/productos', { waitUntil: 'domcontentloaded' });
await page.waitForURL(/\/admin\/productos/, { timeout: 20000 });
await page.waitForTimeout(1500);
await reset(page);
for (const target of ['/admin/resumen', '/admin/categorias', '/admin/nombre-marca', '/admin/usuarios', '/admin/productos']) {
  const link = page.locator(`a[href="${target}"]`).first();
  if (await link.count()) {
    await link.click();
    await page.waitForTimeout(1000);
  }
}
analyze('demo spa nav light -> light', await collect(page), 'light');

// ---------- 5. SPA navigation across surfaces (painted frames via screencast) ----------
await page.goto(DEMO + '/admin/login', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#usuario', { timeout: 20000 });
await page.waitForTimeout(1200);

const navFrames = [];
const onFrame = async (f) => {
  navFrames.push({ ts: f.metadata.timestamp, data: f.data });
  try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {}
};
cdp.on('Page.screencastFrame', onFrame);
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: 1440, maxHeight: 900, everyNthFrame: 1 });
await page.waitForTimeout(400);

const markerA = Date.now();
await page.evaluate(() => {
  history.pushState({}, '', '/repuestos');
  window.dispatchEvent(new PopStateEvent('popstate'));
});
await page.waitForTimeout(1500);

const markerB = Date.now();
await page.evaluate(() => {
  history.pushState({}, '', '/admin/login');
  window.dispatchEvent(new PopStateEvent('popstate'));
});
await page.waitForTimeout(1500);

await cdp.send('Page.stopScreencast');
cdp.off('Page.screencastFrame', onFrame);

const navPixelReport = await page.evaluate(async ({ frames, a, b }) => {
  const sample = async (dataUrl) => {
    const img = new Image();
    img.src = 'data:image/jpeg;base64,' + dataUrl;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(4, 4, 1, 1).data;
    return Math.round(0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2]);
  };
  const out = [];
  for (const f of frames) {
    const rel = f.ts * 1000;
    let phase;
    if (rel < a - 50) phase = 'before-light';
    else if (rel <= a + 200) phase = 'transition-to-dark';
    else if (rel < b - 50) phase = 'dark';
    else if (rel <= b + 200) phase = 'transition-to-light';
    else phase = 'after-light';
    out.push({ rel: Math.round(rel - a), phase, lum: await sample(f.data) });
  }
  return out;
}, { frames: navFrames, a: markerA, b: markerB });

const wrongFrames = navPixelReport.filter((f) => {
  if (f.phase === 'dark') return f.lum > 80;
  if (f.phase === 'before-light' || f.phase === 'after-light') return f.lum < 180;
  return false;
});
if (wrongFrames.length) failures++;
results.push({
  test: 'demo spa nav painted frames (light -> dark -> light)',
  frames: navPixelReport.length,
  wrong: wrongFrames.slice(0, 10),
  ok: wrongFrames.length === 0,
  phases: navPixelReport.reduce((acc, f) => { (acc[f.phase] = acc[f.phase] || []).push(f.lum); return acc; }, {}),
});

await browser.close();

fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ failures, results }, null, 2));
const summary = results.filter((r) => r.expectation);
console.log(JSON.stringify({ failures, ok: failures === 0, checks: summary }, null, 2));
process.exit(failures === 0 ? 0 : 1);
