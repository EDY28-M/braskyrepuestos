import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';
const base = 'http://173.249.205.5:8081';
const report = { checks: [], errors: [] };
const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  page.on('pageerror', error => report.errors.push(error.message));
  const line = fs.readFileSync('README.md', 'utf8').split('\n').find(value => value.startsWith('| Administrador |'));
  const cells = line.split('|').map(value => value.trim().replaceAll(String.fromCharCode(96), ''));
  const auth = await page.request.post(base + '/api/auth/login', { data: { username: cells[2], password: cells[3] } });
  expect(auth.status()).toBe(200);
  const { token } = await auth.json();
  await context.addInitScript(value => sessionStorage.setItem('brasky:token', value), token);
  const allResponse = await page.request.get(base + '/api/products', { headers: { Authorization: `Bearer ${token}` } });
  expect(allResponse.ok()).toBeTruthy();
  const all = await allResponse.json();
  const fields = ['imagenPrincipal', 'imagen2', 'imagen3', 'imagen4'];
  const photographed = all.filter(product => fields.some(field => product[field]));
  expect(photographed.length).toBeGreaterThan(0);
  await page.goto(base + '/admin/productos/destacados');
  await expect(page.locator('.available-horizontal-product').first()).toBeVisible();
  await page.locator('#boot-splash').waitFor({ state: 'detached' });
  await page.locator('.brasky-toast').waitFor({ state: 'detached' });
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole('heading', { name: 'Vitrina de productos', exact: true })).toHaveCount(0);
  report.checks.push('Horizontal layout served by production against the real API');
  report.shellMeasurements = [];
  for (const width of [1920, 1440, 1024, 768]) {
    await page.setViewportSize({ width, height: 1000 });
    const measure = await page.locator('.brasky-compact-shell').evaluate(shell => {
      const rail = shell.querySelector('[data-slot="sidebar-container"]');
      const main = shell.querySelector('#main-content');
      return { viewport: innerWidth, rail: rail.getBoundingClientRect().width, gap: main.getBoundingClientRect().left - rail.getBoundingClientRect().right,
        backgrounds: [shell, shell.querySelector('[data-slot="sidebar-inner"]'), shell.querySelector('.compact-shell-workspace'), main, shell.querySelector('.compact-shell-header')].map(element => getComputedStyle(element).backgroundColor),
        overflow: document.documentElement.scrollWidth > innerWidth };
    });
    expect(measure.rail).toBe(76); expect(measure.gap).toBe(20); expect(new Set(measure.backgrounds).size).toBe(1); expect(measure.overflow).toBe(false);
    report.shellMeasurements.push(measure);
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole('button', { name: 'Productos', exact: true }).click();
  await expect(page.getByRole('menuitem', { name: 'Crear producto', exact: true })).toBeVisible();
  await page.getByRole('menuitem', { name: 'Productos disponibles', exact: true }).click();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await page.getByRole('button', { name: 'Alternar menú lateral', exact: true }).click();
  await expect(page.locator('[data-slot="sidebar"][data-state="expanded"]')).toBeVisible();
  await page.getByRole('button', { name: 'Alternar menú lateral', exact: true }).click();
  await expect(page.locator('[data-slot="sidebar"][data-state="collapsed"]')).toBeVisible();
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  const darkColors = await page.locator('.brasky-compact-shell').evaluate(shell => [shell, shell.querySelector('[data-slot="sidebar-inner"]'), shell.querySelector('.compact-shell-workspace'), shell.querySelector('#main-content'), shell.querySelector('.compact-shell-header')].map(element => getComputedStyle(element).backgroundColor));
  expect(new Set(darkColors).size).toBe(1);
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await page.getByRole('heading', { name: 'Productos disponibles', exact: true }).click();
  await page.screenshot({ path: '../docs/compact-shell-production.png', fullPage: true });
  report.checks.push('Compact76px rail and20px gutter with uniform canvas at1920/1440/1024/768; flyouts, expansion and dark canvas work');

  report.actualProductsWithPhotos = photographed.length;
  expect(await page.locator('.available-horizontal-list').evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length)).toBe(2);
  await page.screenshot({ path: '../docs/available-horizontal-production.png', fullPage: true });
  const product = photographed.find(item => fields.filter(field => item[field]).length > 1) || photographed.find(item => item.fichaTecnica) || photographed[0];
  await page.getByRole('searchbox', { name: 'Buscar productos…' }).fill(product.codigo);
  const article = page.locator('.available-horizontal-product').filter({ hasText: product.codigo }).first();
  const imageButton = article.locator('.available-horizontal-photo');
  await imageButton.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: /Comprar|Consultar con asesor|Aumentar cantidad|Reducir cantidad/ })).toHaveCount(0);
  await expect(dialog.locator('.product-dialog-footer')).toHaveCount(0);
  await expect.poll(() => dialog.locator('.product-dialog-photo img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
  const alignment = await dialog.evaluate(element => {
    const photo = element.querySelector('.product-dialog-photo').getBoundingClientRect();
    const info = element.querySelector('.product-dialog-information').getBoundingClientRect();
    return { top: Math.abs(photo.top - info.top), bottom: Math.abs(photo.bottom - info.bottom), fit: getComputedStyle(element.querySelector('.product-dialog-photo img')).objectFit };
  });
  expect(alignment.top).toBeLessThan(1);
  expect(alignment.bottom).toBeLessThan(1);
  expect(alignment.fit).toBe('contain');
  report.alignment = alignment;
  report.checks.push('Photo and text align at top and bottom; no purchase/consultation/quantity controls');
  await expect(dialog.getByRole('heading', { name: product.producto, exact: true })).toBeVisible();
  for (const field of ['codigo', 'codigoComer', 'marcaNombre', 'categoryName', 'descripcion']) {
    if (product[field]) await expect(dialog).toContainText(product[field]);
  }
  report.modalPhotos = fields.filter(field => product[field]).length;
  if (report.modalPhotos > 1) {
    await expect(dialog.locator('.product-dialog-thumbnails button')).toHaveCount(report.modalPhotos);
    await dialog.getByRole('button', { name: 'Ver imagen 2', exact: true }).click();
    await expect(dialog.getByRole('status')).toContainText('Foto 2 de');
  }
  await page.screenshot({ path: '../docs/available-horizontal-modal-production.png' });
  await dialog.screenshot({ path: '../docs/product-modal-aligned-production.png' });
  await page.keyboard.press('Escape');
  await expect(imageButton).toBeFocused();
  await article.locator('h2 button').click();
  await expect(dialog).toBeVisible();
  report.checks.push('Image and name open complete product details; Escape restores focus');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  }
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Limpiar', exact: true }).click();
  await page.setViewportSize({ width: 390, height: 1000 });
  await page.screenshot({ path: '../docs/available-horizontal-mobile-production.png', fullPage: true });
  report.checks.push('Production layout and modal fit mobile390/320');
  const toggle = page.getByRole('button', { name: 'Alternar menú lateral', exact: true });
  await toggle.click();
  await expect(page.getByRole('dialog', { name: 'Menú de navegación' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(toggle).toBeFocused();
  await page.getByRole('heading', { name: 'Productos disponibles', exact: true }).click();
  await page.screenshot({ path: '../docs/compact-shell-mobile-production.png', fullPage: true });
  report.checks.push('Real mobile drawer opens and closes with focus restored');

  const ping = await page.request.get(base + '/api/auth/ping');
  expect(ping.status()).toBe(200);
  await page.goto(base + '/repuestos');
  await expect(page.locator('h1').first()).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-admincn');
  report.checks.push('Public catalogue and real API remain available');
  expect(report.errors).toEqual([]);
  await context.close();
} catch (error) {
  report.failure = error.message;
  process.exitCode = 1;
} finally {
  fs.writeFileSync('../docs/compact-shell-production-review.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
}
