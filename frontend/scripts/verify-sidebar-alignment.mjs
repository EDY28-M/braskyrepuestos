import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';
const base = process.env.BRASKY_TEST_BASE_URL || 'http://173.249.205.5:8081';
const demo = base.includes('127.0.0.1');
let account;
if (demo) account = JSON.parse(fs.readFileSync('.demo/credentials.json','utf8')).accounts.find(a=>a.role==='Administrador');
else {
 const cells = fs.readFileSync('README.md','utf8').split('\n').find(line=>line.startsWith('| Administrador |')).split('|').map(cell=>cell.trim().replaceAll(String.fromCharCode(96),''));
 account = { username:cells[2],password:cells[3] };
}
const browser=await chromium.launch({headless:true});const report={environment:demo?'demo':'production',errors:[],measurements:[]};
try {
 const page=await browser.newPage({viewport:{width:1920,height:900}});
 page.on('pageerror',error=>report.errors.push(error.message));
 await page.goto(base+'/admin/login');await page.locator('#usuario').fill(account.username);await page.locator('#password').fill(account.password);await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click();await page.waitForURL('**/admin/productos');
 const sidebar=page.locator('[data-slot="sidebar-container"]');
 async function measure(mode){return sidebar.evaluate((el,mode)=>{
  const nodes = mode==='collapsed' ? [el.querySelector('.portal-sidebar-brand img'),el.querySelector('.portal-sidebar-toggle svg'),...el.querySelectorAll('.portal-nav-button > svg:first-child'),el.querySelector('.portal-sidebar-logout svg')] : [...el.querySelectorAll('.portal-nav-button > svg:first-child')];
  const centers=nodes.map(node=>{const r=node.getBoundingClientRect();return r.x+r.width/2;});
  return {mode,width:innerWidth,centers,spread:Math.max(...centers)-Math.min(...centers),overflow:document.documentElement.scrollWidth>innerWidth};
 },mode);}
 for (const width of [1920,1440]) {
  await page.setViewportSize({width,height:900});
  for (const mode of ['collapsed','expanded']) {
   const state=page.locator(`[data-slot="sidebar"][data-state="${mode}"]`);
   if (!await state.count()) await page.getByRole('button',{name:'Alternar menú lateral',exact:true}).click();
   await expect(state).toBeVisible();
   await expect.poll(async()=> (await measure(mode)).spread).toBeLessThan(0.1);
   const measured=await measure(mode);expect(measured.overflow).toBe(false);report.measurements.push(measured);
   if(width===1920){await page.evaluate(()=>document.fonts.ready);await sidebar.screenshot({path:`../docs/sidebar-aligned-${report.environment}-${mode}.png`});}
  }
 }
 await page.getByRole('button',{name:'Productos',exact:true}).click();
 await page.getByRole('link',{name:'Productos disponibles',exact:true}).click();
 await expect(page.locator('.available-horizontal-product').first()).toBeVisible();
 await page.getByRole('button',{name:'Alternar menú lateral',exact:true}).click();
 const products=page.getByRole('button',{name:'Productos',exact:true});await products.click();await expect(page.getByRole('menuitem',{name:'Todos los productos',exact:true})).toBeVisible();await page.keyboard.press('Escape');await expect(products).toBeFocused();
 await page.setViewportSize({width:390,height:900});await page.getByRole('button',{name:'Alternar menú lateral',exact:true}).click();await expect(page.getByRole('dialog',{name:'Menú de navegación'})).toBeVisible();await page.keyboard.press('Escape');
 expect(report.errors).toEqual([]);
} catch(error){report.failure=error.message;process.exitCode=1;}finally{
 fs.writeFileSync(`../docs/sidebar-alignment-${report.environment}.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));await browser.close();
}
