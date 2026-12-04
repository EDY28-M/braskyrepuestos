import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:5179';
const PATH = process.env.TARGET_PATH || '/admin/login';
const OUT = process.env.OUT_DIR || '/tmp/fouc-shots';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await cdp.send('Page.enable');

const frames = [];
cdp.on('Page.screencastFrame', async (f) => {
  frames.push({ ts: f.metadata.timestamp, data: f.data });
  try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {}
});

await page.addInitScript(() => {
  window.__bgSamples = [];
  const get = (el) => el ? getComputedStyle(el).backgroundColor : null;
  const shell = () => document.querySelector('.brasky-shell, .auth-page, .inicio-wrapper');
  function tick() {
    const root = document.getElementById('root');
    window.__bgSamples.push({
      t: Math.round(performance.now() * 10) / 10,
      html: get(document.documentElement),
      body: get(document.body),
      root: get(root),
      child: get(root?.firstElementChild),
      shell: get(shell()),
    });
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
});

page.on('console', (m) => { if (process.env.VERBOSE) console.log('[console]', m.type(), m.text()); });

await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 75, maxWidth: 1440, maxHeight: 900, everyNthFrame: 1 });
const t0 = Date.now();
await page.goto(BASE + PATH, { waitUntil: 'domcontentloaded' });
const domContentLoadedMs = Date.now() - t0;
await page.waitForTimeout(3000);
const meta = await page.evaluate(() => ({
  navT0: performance.timeOrigin,
  paints: performance.getEntriesByType('paint').map((p) => ({ name: p.name, startTime: Math.round(p.startTime) })),
  title: document.title,
}));
const samples = await page.evaluate(() => window.__bgSamples);
await cdp.send('Page.stopScreencast');
await page.screenshot({ path: `${OUT}/final.png` });

// Decode captured frames and sample two pixels.
const frameStats = await page.evaluate(async ({ frames, timeOrigin }) => {
  const sample = async (dataUrl) => {
    const img = new Image();
    img.src = dataUrl;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const px = (x, y) => { const d = g.getImageData(x, y, 1, 1).data; return '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join(''); };
    return { w: img.width, h: img.height, topLeft: px(4, 4), mid: px(Math.floor(img.width / 2), Math.floor(img.height / 2)), bottomRight: px(img.width - 5, img.height - 5) };
  };
  const out = [];
  for (const f of frames) {
    const abs = f.ts * 1000;
    const rel = abs - timeOrigin;
    const p = await sample('data:image/jpeg;base64,' + f.data);
    out.push({ rel: Math.round(rel), ...p });
  }
  return out;
}, { frames, timeOrigin: meta.navT0 });

const transitions = [];
for (let i = 1; i < samples.length; i++) {
  const a = samples[i - 1], b = samples[i];
  if (a.html !== b.html || a.body !== b.body || a.root !== b.root || a.child !== b.child || a.shell !== b.shell) {
    transitions.push({ at: b.t, from: { html: a.html, body: a.body, root: a.root, child: a.child, shell: a.shell }, to: { html: b.html, body: b.body, root: b.root, child: b.child, shell: b.shell } });
  }
}

console.log(JSON.stringify({
  target: BASE + PATH,
  domContentLoadedMs,
  meta,
  firstSamples: samples.slice(0, 3),
  lastSample: samples.at(-1),
  transitions,
  frames: frameStats.filter((f) => f.rel >= -300),
}, null, 2));

await browser.close();
