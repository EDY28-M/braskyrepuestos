import {chromium} from 'playwright';import fs from 'node:fs/promises';
const b=await chromium.launch();const css=(await fs.readFile('src/styles/public-funcar.css','utf8')).replace(/^@import[^;]+;/,'');const result=[];
for(const width of [1440,390]) {
 const c=await b.newContext({viewport:{width,height:900},hasTouch:width<600,isMobile:width<600,reducedMotion:'reduce'});const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://173.249.205.5:8081/',{waitUntil:'domcontentloaded'});await p.locator('.pf-product').first().waitFor();
 const metrics=()=>p.evaluate(()=>{const section=document.querySelector('.pf-shipping').getBoundingClientRect();const get=s=>{const r=document.querySelector(s).getBoundingClientRect();return {top:r.top-section.top,bottom:r.bottom-section.top}};const title=get('.pf-shipping__title'),lead=get('.pf-shipping__lead'),photo=get('.pf-shipping__photo');return {title,lead,photo,titleToText:lead.top-title.bottom,textToImage:photo.top-lead.bottom,overflow:document.documentElement.scrollWidth>innerWidth};});
 await p.evaluate(()=>document.fonts.ready);
 const before=await metrics();if(!process.env.BRASKY_LIVE_REVIEW)await p.addStyleTag({content:css});
 await p.locator('.pf-shipping').scrollIntoViewIfNeeded();await p.locator('.pf-shipping__photo img').evaluate(e=>e.decode());await p.waitForTimeout(200);
 const after=await metrics();
 if(after.titleToText!==(width<600?8:14)||after.textToImage!==(width<600?12:20)||after.overflow)throw new Error('Shipping spacing incorrect');
 await p.locator('.pf-header').evaluate(e=>e.style.visibility='hidden');
 await p.locator('.pf-shipping').screenshot({path:`/root/proyectos/Brasky/docs/shipping-spacing/envios-${width}.png`});result.push({width,before,after,errors});await c.close();
}
console.log(JSON.stringify(result));await fs.writeFile('/root/proyectos/Brasky/docs/shipping-spacing/review.json',JSON.stringify(result,null,2));await b.close();
