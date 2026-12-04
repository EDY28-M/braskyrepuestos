import {chromium} from 'playwright';import fs from 'node:fs/promises';
const b=await chromium.launch();const all=[];const base=process.env.BRASKY_REVIEW_URL||'http://127.0.0.1:5178';
for(const width of [1440,1000,390]){
 const c=await b.newContext({viewport:{width,height:1000},hasTouch:width<600,isMobile:width<600,reducedMotion:'reduce'});const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'/',{waitUntil:'domcontentloaded'});await p.locator('.pf-hero__card').first().waitFor();await p.evaluate(()=>document.fonts.ready);
 for(let index=0;index<3;index++){
  await p.getByRole('tab',{name:`Ir al banner ${index+1}`,exact:true}).click();const slide=p.locator('.pf-hero__slide.is-active');await slide.locator('img').evaluateAll(es=>Promise.all(es.map(e=>e.decode())));await p.waitForTimeout(80);
  const data=await slide.evaluate(e=>{const r=e.getBoundingClientRect(),card=e.querySelector('.pf-hero__card').getBoundingClientRect();return {title:e.querySelector('.pf-hero__title').textContent,hasLogo:!!e.querySelector('.pf-hero__logo'),oldHeadline:e.textContent.includes('BRAKSYREPUESTO'),origins:e.querySelector('.pf-hero__origins').textContent,contentFits:card.left>=0&&card.right<=innerWidth&&card.top>=r.top&&card.bottom<=r.bottom,fontSize:getComputedStyle(e.querySelector('.pf-hero__title')).fontSize,overflow:document.documentElement.scrollWidth>innerWidth};});
  const h1=await p.locator('h1').count();if(data.title!=='Repuestos para transporte liviano y pesado'||data.hasLogo||data.oldHeadline||!data.contentFits||data.overflow||h1!==1)throw new Error(JSON.stringify({width,index,h1,...data}));
  await p.locator('.pf-hero').screenshot({path:`/root/proyectos/Brasky/docs/shipping-map-hover/hero-${width}-${index+1}.png`});all.push({base,width,slide:index+1,h1,...data,errors:[...errors]});
 }
 await c.close();
}
console.log(JSON.stringify(all));await fs.writeFile('/root/proyectos/Brasky/docs/shipping-map-hover/hero-review.json',JSON.stringify(all,null,2));await b.close();
