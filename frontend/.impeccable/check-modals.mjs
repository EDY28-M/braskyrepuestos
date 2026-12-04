import {chromium,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import * as XLSX from 'xlsx';
import {readFileSync} from 'node:fs';
const base='http://127.0.0.1:5191';
const account=JSON.parse(readFileSync('.demo/credentials.json','utf8')).accounts.find(a=>a.role==='Administrador');
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await context.newPage();
const errors=[];page.on('pageerror',error=>errors.push(error.message));
try {
await page.goto(base+'/admin/login');await page.locator('#usuario').fill(account.username);await page.locator('#password').fill(account.password);await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click();await page.waitForURL('**/admin/productos');
const open=page.getByRole('button',{name:'Importar',exact:true});await open.click();let dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(open).toBeFocused();await open.click();
const book=XLSX.utils.book_new();XLSX.utils.book_append_sheet(book,XLSX.utils.json_to_sheet([{'Código':'E2E-PREVIEW-1','Código comercial':'COM-PREVIEW-1','Producto':'Vista previa sin guardar','Marca':'Hyundai','Categoría':'Motor'},{'Código':'E2E-PREVIEW-2','Código comercial':'COM-PREVIEW-2','Producto':'','Marca':'Hyundai','Categoría':'Motor'}]),'Productos');
await dialog.locator('input[type=file]').setInputFiles({name:'preview-only.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(XLSX.write(book,{type:'buffer',bookType:'xlsx'}))});await dialog.getByRole('button',{name:'Continuar',exact:true}).click();
const select=page.getByRole('combobox',{name:'Código',exact:true});await select.click();await expect(page.getByRole('listbox')).toBeVisible();await page.getByRole('option',{name:'Código',exact:true}).click();
const mappingAxe=await new AxeBuilder({page}).include('[role=dialog]').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
await dialog.getByRole('button',{name:'Continuar',exact:true}).click();await expect(dialog.getByText('Productos válidos', {exact:true})).toBeVisible();await expect(dialog.getByRole('button',{name:'Importar 1 productos'})).toBeEnabled();
await page.getByRole('button',{name:'Ver errores de la fila 2'}).focus();await expect(page.getByRole('tooltip')).toBeVisible();
const tooltipBackground=await page.getByRole('tooltip').evaluate(el=>getComputedStyle(el).backgroundColor);await page.keyboard.press('Escape');
await page.locator('[role=dialog]').screenshot({path:'/root/proyectos/Brasky/.impeccable/review/import-preview.png'});
const previewAxe=await new AxeBuilder({page}).include('[role=dialog]').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
await dialog.getByRole('button',{name:'Cancelar',exact:true}).click();await expect(dialog).toHaveCount(0);await expect(open).toBeFocused();
await page.goto(base+'/admin/productos/destacados');const adminPreview=page.getByRole('button',{name:'Ver detalles',exact:true}).first();await adminPreview.click();dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();await dialog.getByRole('button',{name:'Aumentar cantidad'}).click();await expect(dialog.locator('.tabular-nums').filter({hasText:'2'})).toHaveCount(1);const adminDetailAxe=await new AxeBuilder({page}).include('[role=dialog]').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(adminPreview).toBeFocused();
await page.goto(base+'/repuestos');const publicPreview=page.getByRole('button',{name:'Previsualizar',exact:true}).first();await publicPreview.click();dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();await expect(dialog.locator('img').first()).toBeVisible();await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(publicPreview).toBeFocused();
await page.goto(base+'/admin/productos');await page.setViewportSize({width:390,height:844});await page.locator('[data-sidebar=trigger]').click();await expect(page.getByRole('dialog',{name:'Menú de navegación'})).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);
const simplify=r=>r.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}));
console.log(JSON.stringify({importOpenCloseFocus:true,excelMappingSelect:true,previewValidInvalidRows:true,keyboardTooltip:true,tooltipBackground,importCancelFocus:true,adminPreviewQuantityFocus:true,publicPreviewFocus:true,mobileSidebarSpanish:true,mappingA11y:simplify(mappingAxe),previewA11y:simplify(previewAxe),adminDetailA11y:simplify(adminDetailAxe),pageErrors:errors}));
} finally {await browser.close();}
