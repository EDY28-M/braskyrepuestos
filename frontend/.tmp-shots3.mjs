
import { chromium } from 'playwright';
const base = 'http://127.0.0.1:8081';
const out = '/tmp/shots';
const res = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin.demo', password: 'Bk!7WmajYnW5M-77' }) });
const data = await res.json();
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
await ctx.addInitScript((tok) => { try { localStorage.setItem('brasky:demo:token', tok); localStorage.setItem('brasky:token', tok); } catch {} }, data.token);
const page = await ctx.newPage();
async function shot(p, name, full) {
  try { await p.screenshot({ path: out + '/now-' + name + '.png', fullPage: !!full, animations: 'disabled', timeout: 20000 }); console.log(name, 'ok', p.url()); }
  catch (e) { console.log(name, 'FAIL', e.message.slice(0,120)); }
}
for (const [path, name, full] of [['/admin/productos','admin-productos',false], ['/admin/resumen','admin-dashboard',true], ['/admin/categorias','admin-categorias',false], ['/admin/usuarios','admin-usuarios',false]]) {
  await page.goto(base + path, { waitUntil: 'load' });
  await page.waitForTimeout(3500);
  await shot(page, name, full);
}
const p2 = await ctx.newPage();
for (const [path, name] of [['/','home'], ['/repuestos','catalogo']]) {
  await p2.goto(base + path, { waitUntil: 'load' });
  await p2.waitForTimeout(3000);
  await shot(p2, name, false);
}
await browser.close();
