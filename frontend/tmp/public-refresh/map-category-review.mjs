import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const browser=await chromium.launch();const results=[];
for(const width of [1440,390]) {
 const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width<600,isMobile:width<600,reducedMotion:'reduce',locale:'es-PE'});
 const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const mapResponses=[];p.on('response',r=>{if(r.url().includes('google.com/maps?'))mapResponses.push({url:r.url(),status:r.status()});});
 await p.goto(process.env.BRASKY_REVIEW_URL||'http://127.0.0.1:5178/',{waitUntil:'domcontentloaded'});
 await p.locator('.pf-cat').first().waitFor();
 await p.locator('.pf-cats').scrollIntoViewIfNeeded();
 await p.locator('.pf-cat__image').evaluateAll(es=>es.forEach(e=>e.loading='eager'));
 await p.waitForFunction(()=>[...document.querySelectorAll('.pf-cat__image')].every(e=>e.complete&&e.naturalWidth));
 await p.locator('.pf-cat__image').evaluateAll(es=>Promise.all(es.map(e=>e.decode())));
 await p.waitForTimeout(400);
 const cards=await p.locator('.pf-cat').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {width:r.width,height:r.height,imageHeight:e.querySelector('img').getBoundingClientRect().height};}));
 if(cards.length!==3||cards.some(r=>Math.abs(r.width-cards[0].width)>.5||Math.abs(r.height-cards[0].height)>.5)||cards[0].width<280)throw new Error('Category sizing incorrect');
 await p.locator('.pf-cats').screenshot({path:`/root/proyectos/Brasky/docs/map-categories/categories-${width}.png`});
 await p.locator('.pf-contact').scrollIntoViewIfNeeded();
 await p.locator('.pf-map__frame').evaluate(e=>e.loading='eager');
 await p.waitForTimeout(5500);
 await p.locator('.pf-contact').screenshot({path:`/root/proyectos/Brasky/docs/map-categories/map-${width}.png`});
 results.push({url:p.url(),width,cards,iframe:await p.locator('.pf-map__frame').getAttribute('src'),title:await p.locator('.pf-map__frame').getAttribute('title'),mapResponses,overflow:await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),errors});
 await ctx.close();
}
console.log(JSON.stringify(results));await fs.writeFile('/root/proyectos/Brasky/docs/map-categories/review.json',JSON.stringify(results,null,2));await browser.close();
