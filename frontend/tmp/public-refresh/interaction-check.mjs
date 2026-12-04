import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const browser=await chromium.launch();
const report=[];
for(const width of [1600,390]) {
 const context=await browser.newContext({viewport:{width,height:900},hasTouch:width<600,isMobile:width<600,reducedMotion:'reduce',serviceWorkers:'block'});
 const page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5178/repuestos',{waitUntil:'networkidle'});
 await page.locator('.pf-product').first().waitFor();
 const count=await page.locator('.pf-product').count();
 const firstImage=await page.locator('.pf-product__image').first().getAttribute('src');
 const href=await page.locator('.pf-product__quote').first().getAttribute('href');
 if(width>600){await page.locator('.pf-product').first().hover();}
 const quoteVisible=await page.locator('.pf-product__quote').first().isVisible();
 const quoteOpacity=await page.locator('.pf-product__quote').first().evaluate(el=>getComputedStyle(el).opacity);
 await page.getByRole('button',{name:'2',exact:true}).click();
 await page.waitForTimeout(800);
 const page2=await page.locator('.pf-product').count();
 if(width<600){await page.getByRole('button',{name:'Filtros',exact:true}).click();await page.waitForTimeout(100);}
 const motor=page.getByLabel('Motor',{exact:true}).filter({visible:true});
 if(await motor.count()){await motor.click();await page.waitForTimeout(1000);}
 const filterURL=page.url();
 if(width<600){await page.keyboard.press('Escape');}
 await page.goto('http://127.0.0.1:5178/admin/login',{waitUntil:'networkidle'});
 const admin={publicSite:await page.locator('.pf-site').count(),surface:await page.locator('html').getAttribute('data-admincn'),loginForm:await page.locator('input[type="password"]').count()};
 await page.screenshot({path:`/root/proyectos/Brasky/docs/public-refresh/admin-login-${width}.png`,fullPage:true});
 report.push({width,count,firstImage,href,quoteVisible,quoteOpacity,page2,filterURL,admin,errors});
 await context.close();
}
await fs.writeFile('/root/proyectos/Brasky/docs/public-refresh/interactions.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
await browser.close();
