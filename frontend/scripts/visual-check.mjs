import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const admin=JSON.parse(fs.readFileSync('.demo/credentials.json','utf8')).accounts.find(account=>account.role==='Administrador');
const baseURL=process.env.BRASKY_PREVIEW_URL || 'http://127.0.0.1:5179';
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const report={screens:[],errors};
for(const route of ['login','products','dashboard']){
 if(route==='login'){await page.goto(`${baseURL}/admin/login`);await page.getByRole('checkbox',{name:'Mantener mi sesión'}).waitFor();}
 if(route==='products'){await page.locator('#usuario').fill(admin.username);await page.locator('#password').fill(admin.password);await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click();await page.waitForURL('**/admin/productos');await page.getByRole('heading',{name:'Productos',exact:true}).waitFor();}
 if(route==='dashboard'){await page.goto(`${baseURL}/admin/resumen`);await page.getByRole('heading',{name:'Vista general',exact:true}).waitFor();}
 await page.screenshot({path:`../docs/screenshots/${route}-desktop.png`,fullPage:true});
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
 const violations=result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
 report.screens.push({route,violations});console.log(route,JSON.stringify(violations));
}
for(const [name,width,height] of [['tablet',768,1024],['mobile',390,844]]){
 await page.setViewportSize({width,height});await page.screenshot({path:`../docs/screenshots/dashboard-${name}.png`,fullPage:true});
 console.log(name,await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth})));
}
console.log('Errors',errors);fs.writeFileSync('../docs/visual-report.json',JSON.stringify(report,null,2));await browser.close();
