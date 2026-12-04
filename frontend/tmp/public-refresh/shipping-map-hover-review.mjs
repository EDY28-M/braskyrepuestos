import {chromium} from 'playwright';import fs from 'node:fs/promises';
const b=await chromium.launch();const results=[];
const base=process.env.BRASKY_REVIEW_URL||'http://127.0.0.1:5178';
for(const width of [1440,1000,390]){
 const c=await b.newContext({viewport:{width,height:1000},hasTouch:width<600,isMobile:width<600,reducedMotion:'reduce'});const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 for(const [name,path] of [['home','/'],['catalog','/repuestos']]){
  await p.goto(base+path,{waitUntil:'domcontentloaded'});await p.locator('.pf-product').first().waitFor();await p.evaluate(()=>document.fonts.ready);
  if(name==='home'){
   const company=await p.locator('.pf-company .pf-section-head').evaluate(e=>{const h=e.getBoundingClientRect(),d=e.querySelector('p').getBoundingClientRect();return {centerError:Math.abs((h.left+h.width/2)-(d.left+d.width/2)),textAlign:getComputedStyle(e.querySelector('p')).textAlign,gap:d.top-e.querySelector('h2').getBoundingClientRect().bottom};});
   if(company.centerError>1||company.textAlign!=='center')throw new Error('Company lead not centered');
   await p.locator('.pf-company .pf-section-head').scrollIntoViewIfNeeded();await p.locator('.pf-company .pf-section-head').screenshot({path:`/root/proyectos/Brasky/docs/shipping-map-hover/company-${width}.png`});
   await p.locator('.pf-shipping').scrollIntoViewIfNeeded();await p.locator('.pf-shipping__photo img').evaluate(e=>e.decode());await p.locator('.pf-header').evaluate(e=>e.style.visibility='hidden');
   await p.locator('.pf-shipping').screenshot({path:`/root/proyectos/Brasky/docs/shipping-map-hover/shipping-${width}.png`});
   const shipping=await p.locator('.pf-shipping').evaluate(e=>({src:e.querySelector('img').getAttribute('src'),loaded:e.querySelector('img').naturalWidth>0,benefits:e.querySelectorAll('.pf-shipping__benefit').length}));
   results.push({name:'company-shipping',url:base,width,company,shipping,errors:[...errors]});
  }
  const card=p.locator('.pf-product').first();await card.scrollIntoViewIfNeeded();await card.locator('img').evaluate(e=>e.decode());const before=await card.boundingBox();
  if(width>=600)await card.hover({position:{x:22,y:22}});else await card.locator('.pf-product__image-link').focus();
  await p.waitForTimeout(100);
  const state=await card.evaluate(e=>{const q=e.querySelector('.pf-product__quote');return {border:getComputedStyle(e).borderTopColor,button:getComputedStyle(q).backgroundColor,buttonOpacity:getComputedStyle(q).opacity,buttonDisplay:getComputedStyle(q).display};});
  const after=await card.boundingBox();if(state.border!=='rgb(215, 25, 32)'||!['rgb(215, 25, 32)','rgb(181, 18, 24)'].includes(state.button)||state.buttonOpacity!=='1'||state.buttonDisplay==='none'||Math.abs(after.height-before.height)>.5)throw new Error('Card effect failed '+JSON.stringify(state));
  await card.screenshot({path:`/root/proyectos/Brasky/docs/shipping-map-hover/product-${name}-${width}.png`});
  await p.mouse.move(0,0);await card.locator('.pf-product__image-link').focus();
  await p.waitForFunction(()=>getComputedStyle(document.querySelector('.pf-product')).borderTopColor==='rgb(215, 25, 32)',null,{timeout:3000});
  const focusBorder=await card.evaluate(e=>getComputedStyle(e).borderTopColor);if(focusBorder!=='rgb(215, 25, 32)')throw new Error('Focus state failed '+JSON.stringify({width,name,focusBorder}));
  const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);if(overflow||errors.length)throw new Error('Page errors '+JSON.stringify(errors));
  results.push({name,url:base,width,state,focusBorder,layoutShift:after.height-before.height,overflow,errors:[...errors]});
 }
 await c.close();
}
await fs.writeFile('/root/proyectos/Brasky/docs/shipping-map-hover/review.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));await b.close();
