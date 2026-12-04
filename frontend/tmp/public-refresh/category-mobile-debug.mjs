import {chromium} from 'playwright';
const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:900},hasTouch:true,isMobile:true,reducedMotion:'reduce'});const p=await c.newPage();await p.goto('http://127.0.0.1:5178/',{waitUntil:'domcontentloaded'});await p.locator('.pf-cat').first().waitFor();await p.locator('.pf-cats').scrollIntoViewIfNeeded();
await p.locator('.pf-cat__image').evaluateAll(es=>Promise.all(es.map(e=>{e.loading='eager';return e.decode()})));await p.waitForTimeout(700);
console.log(await p.locator('.pf-cat__image').evaluateAll(es=>es.map(e=>({src:e.currentSrc,rect:e.getBoundingClientRect().toJSON(),opacity:getComputedStyle(e).opacity,visibility:getComputedStyle(e).visibility,display:getComputedStyle(e).display}))));
await p.locator('.pf-cats').screenshot({path:'/root/proyectos/Brasky/docs/map-categories/categories-390.png'});await b.close();
