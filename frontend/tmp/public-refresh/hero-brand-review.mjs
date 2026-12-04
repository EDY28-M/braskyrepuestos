import {chromium} from 'playwright';import fs from 'node:fs/promises';
const b=await chromium.launch();const result=[];
for(const width of [1918,1440,1000,390]) {
 const c=await b.newContext({viewport:{width,height:1000},hasTouch:width<600,isMobile:width<600,reducedMotion:'reduce'});const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const url=process.env.BRASKY_REVIEW_URL||'http://127.0.0.1:5178/';
 await p.goto(url,{waitUntil:'domcontentloaded'});await p.locator('.pf-hero__card').first().waitFor();await p.evaluate(()=>document.fonts.ready);
 for(let index=0;index<3;index++){
  await p.getByRole('tab',{name:`Ir al banner ${index+1}`,exact:true}).click();
  const slide=p.locator('.pf-hero__slide.is-active');await slide.locator('img').evaluateAll(es=>Promise.all(es.map(e=>e.decode())));await p.waitForTimeout(100);
  const check=await slide.evaluate(el=>{const card=el.querySelector('.pf-hero__card'),h=el.querySelector('.pf-hero__title'),desc=el.querySelector('.pf-hero__description'),origins=el.querySelector('.pf-hero__origins'),logo=el.querySelector('.pf-hero__logo');const c=card.getBoundingClientRect(),r=el.getBoundingClientRect();return {headline:h.textContent,description:desc.textContent,origins:origins.textContent,logo:logo.getAttribute('src'),broken:[...el.querySelectorAll('img')].some(e=>!e.naturalWidth),contentFits:c.left>=0&&c.right<=innerWidth&&c.top>=r.top&&c.bottom<=r.bottom,overflow:document.documentElement.scrollWidth>innerWidth,copyHeight:c.height,heroHeight:r.height};});
  const h1=await p.locator('h1').count();if(h1!==1||check.broken||!check.contentFits||check.overflow)throw new Error(JSON.stringify({width,index,h1,...check}));
  await p.locator('.pf-hero').screenshot({path:`/root/proyectos/Brasky/docs/hero-branding/hero-${width}-${index+1}.png`});result.push({url,width,slide:index+1,h1,...check,errors:[...errors]});
 }
 await c.close();
}
await fs.writeFile('/root/proyectos/Brasky/docs/hero-branding/review.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));await b.close();
