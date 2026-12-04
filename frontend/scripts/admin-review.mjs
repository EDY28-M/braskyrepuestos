import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const base='http://127.0.0.1:5179';
const account=JSON.parse(fs.readFileSync('.demo/credentials.json','utf8')).accounts.find(a=>a.role==='Administrador');
const browser=await chromium.launch(),context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[],report=[];
page.on('pageerror',e=>errors.push(e.message));
await page.route('**/*',r=>{const u=new URL(r.request().url());return ['localhost','127.0.0.1'].includes(u.hostname)||u.protocol==='data:'?r.continue():r.abort();});
await page.goto(base+'/admin/login');await page.locator('#usuario').fill(account.username);await page.locator('#password').fill(account.password);await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click();await page.waitForURL('**/admin/productos');
for(const [name,path] of [['products','productos'],['dashboard','resumen'],['create-product','productos/crear'],['categories','categorias'],['create-category','categorias/crear'],['brands','nombre-marca'],['users','usuarios'],['create-user','usuarios/crear'],['settings','personalizacion'],['available','productos/destacados']]){
 await page.goto(base+'/admin/'+path);await page.locator('main h1').first().waitFor();await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(200);await page.screenshot({path:`../docs/screenshots/admin-${name}-desktop.png`,fullPage:true});
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
 const violations=result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));report.push({name,violations});console.log(name,JSON.stringify(violations));
 for(const width of [768,390,320]){await page.setViewportSize({width,height:900});const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);if(overflow)console.log('OVERFLOW',name,width);if(width===390&&['dashboard','create-product','settings','products'].includes(name))await page.screenshot({path:`../docs/screenshots/admin-${name}-mobile.png`,fullPage:true});}
 await page.setViewportSize({width:1440,height:1000});
}
fs.writeFileSync('../docs/admin-review.json',JSON.stringify({errors,report},null,2));console.log('Runtime errors:',errors);await browser.close();
