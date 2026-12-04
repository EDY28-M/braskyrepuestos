import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const browser=await chromium.launch();
const out='/root/proyectos/Brasky/docs/public-refresh';
const results=[];
for (const width of [1440,1000,390]) {
 const context=await browser.newContext({viewport:{width,height:900},hasTouch:width<600,isMobile:width<600,reducedMotion:'reduce',serviceWorkers:'block'});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 for(const [name,path] of [['home','/'],['catalog','/repuestos'],['detail','/repuestos/motor/hyundai/filtro-de-aceite-1']]) {
  await page.goto('http://127.0.0.1:5178'+path,{waitUntil:'networkidle'});
  await page.waitForTimeout(600);
  for(let y=0;y<await page.evaluate(()=>document.body.scrollHeight);y+=700){await page.evaluate(y=>window.scrollTo(0,y),y);await page.waitForTimeout(60)}
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.locator('.pf-site img').evaluateAll(es=>es.forEach(e=>e.loading='eager'));
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.pf-site img')).every(e=>e.complete),{},{timeout:10000}).catch(()=>{});
  await page.waitForTimeout(200);
  await page.screenshot({path:`${out}/${name}-${width}.png`,fullPage:true});
  results.push({name,width,h1:await page.locator('h1').count(),overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),badImages:await page.locator('.pf-site img').evaluateAll(es=>es.filter(e=>!e.complete||e.naturalWidth===0).map(e=>e.src)),cards:await page.locator('.pf-product').count(),whatsapp:await page.locator('a[href^="https://wa.me/"]').first().getAttribute('href').catch(()=>null),errors:[...errors]});
 }
 await context.close();
}
await fs.writeFile(`${out}/visual-review.json`,JSON.stringify(results,null,2));
console.log(JSON.stringify(results));
await browser.close();
