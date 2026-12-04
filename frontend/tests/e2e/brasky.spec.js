import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import * as XLSX from 'xlsx';
import fs from 'node:fs';
import { Buffer } from 'node:buffer';
import { DEFAULT_PAGE_CONTENT } from '../../src/lib/siteContent.js';
const accounts=JSON.parse(fs.readFileSync('.demo/credentials.json','utf8')).accounts;
const admin=accounts.find(a=>a.role==='Administrador'),seller=accounts.find(a=>a.role==='Vendedor');
test.beforeEach(async({page})=>{await page.route('**/*',route=>{const url=new URL(route.request().url());return (['127.0.0.1','localhost'].includes(url.hostname)||url.hostname.endsWith('.localhost'))||url.protocol==='data:'?route.continue():route.abort();});});
async function login(page,account=admin,{rememberMe=true}={}){await page.goto('/admin/login');await page.getByRole('textbox',{name:'Usuario',exact:true}).fill(account.username);await page.locator('#password').fill(account.password);await page.getByRole('checkbox',{name:'Mantener mi sesión'}).setChecked(rememberMe);await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click();await page.waitForURL(account.role==='Vendedor'?'**/vendedor/productos':'**/admin/productos');await expect(page.getByRole('heading',{name:'Productos',exact:true})).toBeVisible({timeout:30000});}
async function apiToken(request,account=admin){const r=await request.post('/api/auth/login',{data:{username:account.username,password:account.password}});expect(r.ok()).toBeTruthy();return(await r.json()).token;}
async function a11y(page){const r=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);}

test('login errors, manual credentials, role redirect, reload and logout',async({page})=>{
 await page.goto('/admin/login');await page.locator('#usuario').fill('incorrecto');await page.locator('#password').fill('incorrecto');await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click();await expect(page.getByRole('alert')).toContainText('no son correctos');
 await expect(page.getByRole('group',{name:'Cuentas de demostración'})).toHaveCount(0);await expect(page.getByText('Ver credenciales de demostración')).toHaveCount(0);await expect(page.getByRole('link',{name:'Volver al catálogo'})).toHaveCount(0);await page.locator('#usuario').fill(admin.username);await page.locator('#password').fill(admin.password);await page.getByRole('checkbox',{name:'Mantener mi sesión'}).check();await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click();await page.waitForURL('**/admin/productos');
 await page.reload();await expect(page.getByRole('heading',{name:'Productos',exact:true})).toBeVisible();await page.getByRole('button',{name:'Abrir perfil de usuario'}).click();await expect(page.getByRole('menu')).toContainText(admin.email);await page.getByRole('menuitem',{name:'Cerrar sesión',exact:true}).click();await page.waitForURL('**/admin/login');
 await page.goto('/admin/usuarios');await page.waitForURL('**/admin/login');
});

test('all original admin and public routes render including slugs and redirects',async({page})=>{
 test.setTimeout(180000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await login(page);
 const routes=['/admin','/admin/resumen','/admin/productos','/admin/productos/crear','/admin/productos/editar/1','/admin/productos/destacados','/admin/categorias','/admin/categorias/crear','/admin/categorias/editar/1','/admin/nombre-marca','/admin/nombre-marca/crear','/admin/nombre-marca/editar/1','/admin/usuarios','/admin/usuarios/crear','/admin/usuarios/editar/1','/admin/personalizacion','/admin/acceso-denegado'];
 for(const route of routes){await page.goto(route);await expect(page.locator('main h1').first()).toBeVisible();await expect(page.locator('main')).not.toContainText('Error al cargar');}
 const publicRoutes=['/','/repuestos','/repuestos/marcas/hyundai','/repuestos/motor','/repuestos/motor/hyundai','/repuestos/motor/filtro-de-aceite-1','/repuestos/motor/hyundai/filtro-de-aceite-1','/motor/hyundai/filtro-de-aceite-1','/productos/1','/envios-provincias','/nosotros','/contacto'];
 for(const route of publicRoutes){await page.goto(route);await expect(page.locator('h1').first()).toBeVisible();await expect(page.locator('body')).not.toContainText('Something went wrong');}
 for(const route of ['/productos?search=filtro#catalogo','/catalogo?search=filtro#catalogo']){await page.goto(route);await expect(page).toHaveURL(/\/repuestos\?search=filtro#catalogo/);}
 expect(errors).toEqual([]);
});

test('product filters, AND search, page size, pagination, publishing and featured',async({page,request})=>{
 await login(page);const inventoryToken=await apiToken(request);const inventory=await(await request.get('/api/products',{headers:{Authorization:`Bearer ${inventoryToken}`}})).json();const drafts=inventory.filter(p=>!(p.imagenPrincipal||p.imagen2||p.imagen3||p.imagen4)).length;await page.getByRole('searchbox',{name:'Buscar productos',exact:true}).fill('filtro Hyundai');await expect(page.locator('tbody tr')).toHaveCount(1);await expect(page.locator('tbody')).toContainText('Filtro de aceite');
 await page.getByRole('searchbox',{name:'Buscar productos',exact:true}).fill('zzzz-no-existe');await expect(page.locator('tbody')).toContainText('No hay productos');await page.getByRole('searchbox',{name:'Buscar productos',exact:true}).fill('');
 await page.getByRole('button',{name:'Borradores',exact:true}).click();await expect(page).toHaveURL(/filter=borradores/);await expect(page.locator('tbody tr')).toHaveCount(drafts);
 await page.getByRole('button',{name:'Publicar',exact:true}).click();await page.getByRole('switch',{name:'Publicar Filtro de aceite',exact:true}).uncheck();await expect(page.getByRole('switch',{name:'Publicar Filtro de aceite',exact:true})).not.toBeChecked();await page.getByRole('switch',{name:'Publicar Filtro de aceite',exact:true}).check();
 const featured=page.getByRole('switch',{name:'Destacar Filtro de aceite',exact:true});await featured.uncheck();await expect(featured).not.toBeChecked();await featured.check();
 await page.getByRole('button',{name:'Todos',exact:true}).click();await page.getByRole('combobox',{name:'Registros por página',exact:true}).selectOption('20');await expect(page.locator('tbody tr')).toHaveCount(Math.min(20,inventory.length));await page.getByRole('combobox',{name:'Registros por página',exact:true}).selectOption('7');await page.getByRole('button',{name:'Página siguiente',exact:true}).click();await expect(page).toHaveURL(/page=2/);await expect(page.locator('tbody tr')).toHaveCount(7);
});

test('category CRUD validates and keeps delete confirmation focus',async({page})=>{
 await login(page);await page.goto('/admin/categorias/crear');await page.getByRole('textbox',{name:'Nombre',exact:true}).fill('12');await page.getByRole('button',{name:'Guardar Categoría',exact:true}).click();await expect(page.locator('main')).toContainText('al menos 3');
 await page.getByRole('textbox',{name:'Nombre',exact:true}).fill('Prueba E2E categoría');await page.getByRole('textbox',{name:'Descripción',exact:true}).fill('Registro temporal automatizado');await page.getByRole('button',{name:'Guardar Categoría',exact:true}).click();await page.waitForURL('**/admin/categorias');
 let row=page.getByRole('row').filter({hasText:'Prueba E2E categoría'});await row.getByRole('link',{name:'Editar registro'}).click();await page.getByRole('textbox',{name:'Nombre',exact:true}).fill('Prueba E2E editada');await page.getByRole('button',{name:/Actualizar|Guardar/}).click();await page.waitForURL('**/admin/categorias');
 row=page.getByRole('row').filter({hasText:'Prueba E2E editada'});await row.getByRole('button',{name:'Eliminar registro'}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();await expect(row.getByRole('button',{name:'Eliminar registro'})).toBeFocused();await row.getByRole('button',{name:'Eliminar registro'}).click();await page.getByRole('dialog').getByRole('button',{name:'Eliminar',exact:true}).click();await expect(row).toHaveCount(0);
});

test('admin can choose the first home category and the public sections follow that order',async({page,request})=>{
 const token=await apiToken(request);
 const headers={Authorization:`Bearer ${token}`};
 const original=await(await request.get('/api/categories',{headers})).json();
 const chosen=original.find(category=>category.name==='Sistema eléctrico');
 expect(chosen).toBeTruthy();
 try {
  await login(page);
  await page.goto('/admin/categorias');
  await page.getByRole('row').filter({hasText:chosen.name}).getByRole('button',{name:`Poner ${chosen.name} primero`}).first().click();
  await expect(page.locator('tbody tr').first()).toContainText(chosen.name);
  const ordered=await(await request.get('/api/products/public/categories')).json();
  expect(ordered[0].id).toBe(chosen.id);
  expect((await request.put('/api/categories/order',{headers,data:{categoryIds:[chosen.id,chosen.id]}})).status()).toBe(400);
  await page.goto('/');
  await expect(page.locator('.pf-tabs__item').first()).toHaveText(chosen.name);
  await expect(page.locator('.pf-cat__title').first()).toHaveText(chosen.name);
  expect((await request.put('/api/categories/order',{data:{categoryIds:original.map(category=>category.id)}})).status()).toBe(401);
 } finally {
  const restored=await request.put('/api/categories/order',{headers,data:{categoryIds:original.map(category=>category.id)}});
  expect(restored.ok()).toBeTruthy();
 }
});

test('brand CRUD preserves name, state and deletion',async({page})=>{
 await login(page);await page.goto('/admin/nombre-marca/crear');await page.getByRole('textbox',{name:'Nombre de la marca',exact:true}).fill('E2E Marca');await page.getByRole('button',{name:/Guardar Marca/}).click();await page.waitForURL('**/admin/nombre-marca');
 let row=page.getByRole('row').filter({hasText:'E2E Marca'});await row.getByRole('link',{name:'Editar registro'}).click();await page.getByRole('textbox',{name:'Nombre de la marca',exact:true}).fill('E2E Marca editada');await page.getByRole('button',{name:/Actualizar|Guardar/}).click();await page.waitForURL('**/admin/nombre-marca');row=page.getByRole('row').filter({hasText:'E2E Marca editada'});await row.getByRole('button',{name:'Eliminar registro'}).click();await page.getByRole('dialog').getByRole('button',{name:'Eliminar',exact:true}).click();await expect(row).toHaveCount(0);
});

test('user CRUD, mismatched password validation and edit role payload',async({page,request})=>{
 await login(page);await page.goto('/admin/usuarios/crear');await page.getByRole('textbox',{name:'Nombre de usuario',exact:true}).fill('e2e.user');await page.getByRole('textbox',{name:'Correo electrónico',exact:true}).fill('e2e.user@example.test');await page.locator('[name=password]').fill('Local!E2E423');await page.locator('[name=confirmPassword]').fill('Diferente!');await page.getByRole('button',{name:/Guardar Usuario/}).click();await expect(page.locator('main')).toContainText('no coinciden');await page.locator('[name=confirmPassword]').fill('Local!E2E423');await page.getByRole('combobox',{name:'Rol',exact:true}).selectOption('2');await page.getByRole('button',{name:/Guardar Usuario/}).click();await page.waitForURL('**/admin/usuarios');
 let row=page.getByRole('row').filter({hasText:'e2e.user'});await row.getByRole('link',{name:'Editar registro'}).click();await page.getByRole('combobox',{name:'Rol',exact:true}).selectOption('Administrador');await page.getByRole('button',{name:/Actualizar|Guardar/}).click();await page.waitForURL('**/admin/usuarios');row=page.getByRole('row').filter({hasText:'e2e.user'});await expect(row).toContainText('Administrador');const auth=await request.post('/api/auth/login',{data:{username:'e2e.user',password:'Local!E2E423'}});expect((await auth.json()).role).toBe('Administrador');
 await row.getByRole('button',{name:'Eliminar registro'}).click();await page.getByRole('dialog').getByRole('button',{name:'Eliminar',exact:true}).click();await expect(row).toHaveCount(0);
});

test('create, edit and delete product with codes, image URLs and technical fields',async({page})=>{
 await login(page);await page.goto('/admin/productos/crear');await page.locator('[name=codigo]').fill('E2E-999');await page.locator('[name=codigoComer]').fill('COM-E2E-999');await page.locator('[name=producto]').fill('Producto E2E temporal');await page.locator('[name=marcaId]').selectOption('1');await page.locator('[name=categoryId]').selectOption('1');await page.locator('[name=descripcion]').fill('Registro automatizado local');
 await page.getByPlaceholder('https://ejemplo.com/repuesto.jpg').fill('http://127.0.0.1:5188/images/parts-finder-piston.jpg');await page.getByRole('button',{name:'Agregar imagen',exact:true}).click();await page.getByRole('button',{name:/Agregar Campo/}).click();await page.getByPlaceholder('Etiqueta (ej: Material)').fill('Modelo');await page.getByPlaceholder('Valor (ej: Aluminio Brazed)').fill('Ejemplo local');await page.getByRole('button',{name:'Guardar producto',exact:true}).click();await page.waitForURL('**/admin/productos');
 await page.getByRole('searchbox',{name:'Buscar productos',exact:true}).fill('E2E-999');let row=page.locator('tbody tr').filter({hasText:'E2E-999'});await expect(row).toContainText('Producto E2E temporal');await row.getByRole('link',{name:'Editar registro'}).click();await expect(page.getByPlaceholder('Etiqueta (ej: Material)')).toHaveValue('Modelo');await expect(page.getByPlaceholder('Valor (ej: Aluminio Brazed)')).toHaveValue('Ejemplo local');await page.locator('[name=producto]').fill('Producto E2E editado');await page.getByRole('button',{name:/Actualizar producto|Guardar cambios/i}).click();await page.waitForURL('**/admin/productos*');await page.getByRole('searchbox',{name:'Buscar productos',exact:true}).fill('E2E-999');row=page.locator('tbody tr').filter({hasText:'E2E-999'});await expect(row).toContainText('Producto E2E editado');await row.getByRole('button',{name:'Eliminar registro'}).click();await page.getByRole('dialog').getByRole('button',{name:'Eliminar',exact:true}).click();await expect(page.locator('tbody')).toContainText('No hay productos');
});

test('Excel export downloads all actual rows and import maps an actual workbook',async({page})=>{
 await login(page);const downloadEvent=page.waitForEvent('download');await page.getByRole('button',{name:/Exportar/,exact:true}).click();const download=await downloadEvent;expect(download.suggestedFilename()).toMatch(/productos_.*\.xlsx/);const workbook=XLSX.read(fs.readFileSync(await download.path()));expect(XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]).length).toBeGreaterThanOrEqual(18);
 const book=XLSX.utils.book_new();XLSX.utils.book_append_sheet(book,XLSX.utils.json_to_sheet([{'Código':'E2E-IMPORT-1','Código comercial':'E2E-COM-IMPORT-1','Producto':'Importado Excel E2E','Marca':'Hyundai','Categoría':'Motor','Descripción':'Ejemplo importado local'}]),'Productos');
 await page.getByRole('button',{name:'Importar',exact:true}).click();const dialog=page.getByRole('dialog');await dialog.locator('input[type=file]').setInputFiles({name:'catalogo-e2e.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(XLSX.write(book,{type:'buffer',bookType:'xlsx'}))});await dialog.getByRole('button',{name:'Continuar',exact:true}).click();await dialog.getByRole('button',{name:'Continuar',exact:true}).click();await dialog.getByRole('button',{name:'Importar 1 productos',exact:true}).click();await expect(dialog).toContainText('1 productos listos',{timeout:20000});await dialog.getByRole('button',{name:'Ver listado',exact:true}).click();await page.getByRole('searchbox',{name:'Buscar productos',exact:true}).fill('E2E-IMPORT-1');await expect(page.locator('tbody')).toContainText('Importado Excel E2E');
});

test('seller has no edit controls and admin routes deny access',async({page,request})=>{
 await login(page,seller);await expect(page.getByRole('button',{name:'Importar',exact:true})).toHaveCount(0);await expect(page.getByRole('link',{name:'Editar registro'})).toHaveCount(0);await expect(page.locator('main')).toContainText('Solo lectura');await page.goto('/admin/usuarios');await page.waitForURL('**/vendedor/acceso-denegado');await expect(page.getByRole('heading',{name:/Acceso/})).toBeVisible();const token=await apiToken(request,seller);expect((await request.delete('/api/products/1',{headers:{Authorization:`Bearer ${token}`}})).status()).toBe(403);await page.goto('/vendedor/productos/destacados');await expect(page.locator('h1')).toContainText('Productos');
});

test('recovery and reset run against local mail without sending email',async({page,request})=>{
 const token=await apiToken(request);await request.post('/api/users',{headers:{Authorization:`Bearer ${token}`},data:{Username:'recovery.e2e',Email:'recovery.e2e@example.test',Password:'Old!Local478',RoleId:2}});
 await page.goto('/admin/forgot-password');await page.locator('#email').fill('recovery.e2e@example.test');await page.getByRole('button',{name:'Enviar instrucciones'}).click();await page.getByRole('link',{name:'Abrir enlace del buzón demo'}).click();await page.locator('#newPassword').fill('New!Local847');await page.locator('#confirmPassword').fill('Different!');await page.getByRole('button',{name:'Guardar contraseña'}).click();await expect(page.getByRole('alert')).toContainText('no coinciden');await page.locator('#confirmPassword').fill('New!Local847');await page.getByRole('button',{name:'Guardar contraseña'}).click();await expect(page.getByRole('status')).toContainText('actualizada correctamente');await login(page,{username:'recovery.e2e',password:'New!Local847',role:'Vendedor'});
});

test('admin customization opens the image editor with the current page defaults',async({page})=>{
 await login(page);await page.route('**/api/site-settings?*',route=>route.fulfill({json:{logoUrl:null,updatedAt:'2026-10-26T00:00:00Z',pageContent:DEFAULT_PAGE_CONTENT}}));await page.getByRole('link',{name:'Personalización de página',exact:true}).click();await page.waitForURL('**/admin/personalizacion');await expect(page.getByRole('heading',{name:'Personalización de página',exact:true})).toBeVisible();await expect(page.locator('.site-banner-editor')).toHaveCount(3);await expect(page.getByRole('button',{name:'Guardar cambios',exact:true})).toBeDisabled();
});

test('desktop, tablet, mobile drawer, reduced motion and WCAG checks',async({page})=>{
 await page.goto('/admin/login');await page.getByRole('checkbox',{name:'Mantener mi sesión'}).waitFor();await a11y(page);await login(page);await a11y(page);await page.goto('/admin/resumen');await expect(page.getByRole('heading',{name:'Vista general',exact:true})).toBeVisible();await a11y(page);
 for(const width of [1440,1024,768,390,320]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.getByRole('button',{name:'Alternar menú lateral'}).click();await expect(page.getByRole('dialog',{name:'Menú de navegación'})).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.getByRole('button',{name:'Alternar menú lateral'})).toBeFocused();
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/admin/productos');await expect(page.getByRole('heading',{name:'Productos',exact:true})).toBeVisible();await page.getByRole('button',{name:'Importar',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await a11y(page);
});

test('server-side session revocation clears auth and protected query state',async({page})=>{
 await login(page);
 await page.evaluate(async()=>{const token=localStorage.getItem('brasky:demo:token');const response=await fetch('/api/auth/logout',{method:'POST',headers:{Authorization:`Bearer ${token}`}});if(!response.ok)throw new Error('No se pudo revocar sesión demo');});
 await page.reload();await page.waitForURL('**/admin/login');expect(await page.evaluate(()=>localStorage.getItem('brasky:demo:token'))).toBeNull();await expect(page.getByRole('heading',{name:'Inicia sesión en BRAKSY'})).toBeVisible();
});

test('available products support search, category and accessible detail modal',async({page})=>{
 await login(page);await page.goto('/admin/productos/destacados');
 await page.getByRole('searchbox',{name:'Buscar productos…'}).fill('filtro');await expect(page.locator('article')).toHaveCount(2);await page.getByRole('searchbox',{name:'Buscar productos…'}).fill('');
 await page.getByRole('combobox',{name:'Filtrar por categoría'}).selectOption({label:'Motor'});await expect(page.locator('article')).toHaveCount(3);
 const open=page.getByRole('button',{name:'Ver detalles',exact:true}).first();await open.click();const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();await expect(dialog.locator('img').first()).toBeVisible();await expect(dialog.getByRole('button',{name:/Comprar|Consultar con asesor|Aumentar cantidad|Reducir cantidad/})).toHaveCount(0);await a11y(page);await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(open).toBeFocused();
});

test('admin hostname retains root and login aliases',async({page})=>{
 await page.goto('http://admin.localhost:5188/');await expect(page).toHaveURL('http://admin.localhost:5188/login');await expect(page.getByRole('heading',{name:'Inicia sesión en BRAKSY'})).toBeVisible();await page.locator('#usuario').fill(admin.username);await page.locator('#password').fill(admin.password);await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click();await expect(page).toHaveURL('http://admin.localhost:5188/admin/productos');await page.getByRole('button',{name:'Abrir perfil de usuario'}).click();await page.getByRole('menuitem',{name:'Cerrar sesión',exact:true}).click();await expect(page).toHaveURL('http://admin.localhost:5188/login');
});

for (const rememberMe of [false, true]) {
 test(`session persistence follows remember me = ${rememberMe}`, async ({ browser }) => {
  const context = await browser.newContext();
  let restoredContext;
  try {
   const page = await context.newPage();
   await login(page, admin, { rememberMe });
   const stored = await page.evaluate(() => ({ local: localStorage.getItem('brasky:demo:token'), session: sessionStorage.getItem('brasky:demo:token') }));
   expect(Boolean(stored.local)).toBe(rememberMe);
   expect(Boolean(stored.session)).toBe(!rememberMe);
   await page.reload();
   await expect(page.getByRole('heading', { name: 'Productos', exact: true })).toBeVisible();
   const savedState = await context.storageState();
   await context.close();
   restoredContext = await browser.newContext({ storageState: savedState });
   const restoredPage = await restoredContext.newPage();
   await restoredPage.goto('/admin/productos');
   if (rememberMe) {
    await expect(restoredPage.getByRole('heading', { name: 'Productos', exact: true })).toBeVisible();
   } else {
    await restoredPage.waitForURL('**/admin/login');
    await login(restoredPage, admin, { rememberMe });
   }
   await restoredPage.getByRole('button', { name: 'Abrir perfil de usuario' }).click();
   await restoredPage.getByRole('menuitem', { name: 'Cerrar sesión', exact: true }).click();
   await restoredPage.waitForURL('**/admin/login');
   const afterLogout = await restoredPage.evaluate(() => ({ local: localStorage.getItem('brasky:demo:token'), session: sessionStorage.getItem('brasky:demo:token') }));
   expect(afterLogout).toEqual({ local: null, session: null });
  } finally {
   await context.close();
   await restoredContext?.close();
  }
 });
}
