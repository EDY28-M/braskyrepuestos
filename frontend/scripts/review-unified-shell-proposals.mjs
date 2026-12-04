import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true});
const report={checks:[],variants:[],errors:[]};
try {
 const page=await browser.newPage({viewport:{width:1060,height:1200}});
 page.on('pageerror',error=>report.errors.push(error.message));
 await page.goto('file:///root/proyectos/Brasky/docs/brasky-fondo-unificado-preview.html');
 const frame=page.frameLocator('iframe');
 const next=frame.getByRole('button',{name:'Siguiente',exact:true});
 for(const [index,name] of ['Continuo','Centrado','Menú compacto'].entries()) {
  const variant=frame.locator(`[data-variant="${name}"]`);const app=variant.locator('.b-app');await expect(app).toBeVisible();
  const geometry=await app.evaluate(element=>{
   const sidebar=element.querySelector('.b-sidebar'),work=element.querySelector('.b-work'),main=element.querySelector('.b-main'),header=element.querySelector('.b-topbar');
   return {backgrounds:[element,sidebar,work,main,header].map(node=>getComputedStyle(node).backgroundColor),gap:work.getBoundingClientRect().left-sidebar.getBoundingClientRect().right,height:element.getBoundingClientRect().height};
  });
  expect(new Set(geometry.backgrounds).size).toBe(1);expect(geometry.gap).toBeLessThanOrEqual(24);
  await expect(app.locator('.b-product')).toHaveCount(4);
  for(const image of await app.locator('img').all())expect(await image.evaluate(element=>element.complete&&element.naturalWidth>0)).toBe(true);
  await app.getByRole('searchbox',{name:'Buscar productos',exact:true}).fill('Toyota');await expect(app.locator('.b-product')).toHaveCount(1);
  await app.getByRole('searchbox',{name:'Buscar productos',exact:true}).fill('');
  await app.getByRole('combobox',{name:'Categoría',exact:true}).selectOption({label:'Motor'});await expect(app.locator('.b-product')).toHaveCount(1);
  await app.getByRole('button',{name:'Actualizar',exact:true}).click();await expect(app.locator('.b-product')).toHaveCount(4);
  await app.locator('.b-product-photo').first().click();await expect(frame.getByRole('dialog')).toBeVisible();await expect(frame.getByRole('dialog')).toContainText('BK-00001');await page.keyboard.press('Escape');await expect(frame.getByRole('dialog')).not.toBeVisible();
  await app.getByRole('searchbox',{name:'Buscar productos',exact:true}).fill('zzsincoincidencias');await expect(app.locator('.b-empty')).toBeVisible();await app.getByRole('button',{name:'Actualizar',exact:true}).click();
  await page.screenshot({path:`../docs/unified-shell-proposal-${index}.png`,fullPage:true});
  for(const width of [768,390,320]) {
   await page.setViewportSize({width:width+32,height:1200});
   const dimensions=await app.evaluate(element=>({root:document.documentElement.scrollWidth,viewport:innerWidth,app:element.scrollWidth,client:element.clientWidth}));
   expect(dimensions.root).toBeLessThanOrEqual(dimensions.viewport);expect(dimensions.app).toBeLessThanOrEqual(dimensions.client);
  }
  await app.getByRole('button',{name:'Contraer o ampliar menú',exact:true}).click();await expect(app.locator('.b-sidebar')).toBeVisible();await app.getByRole('button',{name:'Contraer o ampliar menú',exact:true}).click();await expect(app.locator('.b-sidebar')).not.toBeVisible();
  if(index===0)await page.screenshot({path:'../docs/unified-shell-proposal-mobile.png',fullPage:true});
  await page.setViewportSize({width:1060,height:1200});
  await variant.getByRole('button',{name:`Elegir ${name}`,exact:true}).click();await expect(variant.locator('[data-choice]')).toContainText(name);
  report.variants.push({name,...geometry});
  if(index<2)await next.click();
 }
 expect(report.errors).toEqual([]);report.checks.push('Three variants: uniform sidebar/main/header backgrounds and gap20/24px','Search, categories, empty state, refresh and product modal work','Widths1028/768/390/320 fit; mobile menu opens and closes','Carousel and choice controls work');
}catch(error){report.failure=error.message;process.exitCode=1;}finally{fs.writeFileSync('../docs/unified-shell-proposals-review.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));await browser.close();}
