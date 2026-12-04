import {chromium} from 'playwright';import fs from 'node:fs/promises';
const b=await chromium.launch();const result=[];
for(const width of [1440,390]) {
 const c=await b.newContext({viewport:{width,height:900},hasTouch:width<600,isMobile:width<600,reducedMotion:'reduce',locale:'es-PE'});const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const url=process.env.BRASKY_REVIEW_URL||'http://127.0.0.1:5178/';
 await p.goto(url,{waitUntil:'domcontentloaded'});await p.locator('.pf-product').first().waitFor();
 await p.locator('.pf-contact').scrollIntoViewIfNeeded();await p.locator('.pf-map__frame').evaluate(e=>e.loading='eager');await p.waitForTimeout(4500);
 const geometry=await p.evaluate(()=>{const get=s=>document.querySelector(s).getBoundingClientRect().toJSON();return {grid:get('.pf-contact__grid'),copy:get('.pf-contact__copy'),map:get('.pf-map'),gap:getComputedStyle(document.querySelector('.pf-contact__grid')).gap,overflow:document.documentElement.scrollWidth>innerWidth}});
 await p.locator('.pf-contact').screenshot({path:`/root/proyectos/Brasky/docs/contact-compact/contact-${width}.png`});result.push({url,width,geometry,errors});await c.close();
}
console.log(JSON.stringify(result));await fs.writeFile('/root/proyectos/Brasky/docs/contact-compact/review.json',JSON.stringify(result,null,2));await b.close();
