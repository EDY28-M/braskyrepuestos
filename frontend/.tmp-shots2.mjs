
import { chromium } from 'playwright';
const base = 'http://127.0.0.1:8081';
const out = '/tmp/shots';
const res = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin.demo', password: 'Bk!7WmajYnW5M-77' }) });
const data = await res.json();
console.log('login status', res.status, 'token?', !!data.token);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
await ctx.addInitScript((tok) => { try { localStorage.setItem('brasky:demo:token', tok); localStorage.setItem('brasky:token', tok); } catch {} }, data.token);
const page = await ctx.newPage();
for (const [path, name, full] of [['/admin/productos','admin-productos',false], ['/admin/resumen','admin-dashboard',true], ['/admin/categorias','admin-categorias',false], ['/admin/usuarios','admin-usuarios',false]]) {
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: out + '/now-' + name + '.png', fullPage: full });
  console.log(name, 'ok', page.url());
}
const p2 = await ctx.newPage();
for (const [path, name] of [['/','home'], ['/repuestos','catalogo'], ['/repuestos?categoria=motor','catalogo-motor']]) {
  await p2.goto(base + path, { waitUntil: 'networkidle' });
  await p2.waitForTimeout(2000);
  await p2.screenshot({ path: out + '/now-' + name + '.png', fullPage: false });
  console.log(name, 'ok', p2.url());
}
await browser.close();
