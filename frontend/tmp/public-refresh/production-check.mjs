import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const browser=await chromium.launch();
const report=[];
for(const width of [1440,390]) {
 const context=await browser.newContext({viewport:{width,height:900},hasTouch:width<600,isMobile:width<600,reducedMotion:'reduce',serviceWorkers:'block'});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const [name,path] of [['home','/'],['catalog','/repuestos'],['detail','/repuestos/motor/hyundai/filtro-de-aceite-1'],['admin','/admin/login']]) {
  const response=await page.goto('http://173.249.205.5:8081'+path,{waitUntil:'networkidle'});
  if(name==='catalog')await page.locator('.pf-product').first().waitFor();
  if(name==='home')await page.locator('.pf-hero__image').first().waitFor();
  const check=await page.evaluate(()=>({h1:document.querySelectorAll('h1').length,publicSite:document.querySelectorAll('.pf-site').length,admin:document.documentElement.hasAttribute('data-admincn'),overflow:document.documentElement.scrollWidth>innerWidth,phone:[...document.querySelectorAll('a[href^="https://wa.me/"]')].every(e=>e.href.startsWith('https://wa.me/51960268264')),images:[...document.querySelectorAll('.pf-product__image')].map(e=>e.getAttribute('src'))}));
  if(name==='catalog'&&width===390)await page.locator('.pf-product').first().scrollIntoViewIfNeeded();
  await page.screenshot({path:`/root/proyectos/Brasky/docs/public-refresh/production-${name}-${width}.png`,fullPage:name==='catalog'});
  report.push({name,width,status:response.status(),...check,errors:[...errors]});
 }
 await context.close();
}
await fs.writeFile('/root/proyectos/Brasky/docs/public-refresh/production-review.json',JSON.stringify(report,null,2));
if(report.some(r=>r.status!==200||r.overflow||r.errors.length||!r.phone||(r.name==='admin'?(r.publicSite!==0||!r.admin):r.publicSite!==1)))throw new Error('Production verification failed: '+JSON.stringify(report));
console.log(JSON.stringify(report));await browser.close();
