import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const accounts = JSON.parse(fs.readFileSync('.demo/credentials.json', 'utf8')).accounts;
const admin = accounts.find(account => account.role === 'Administrador');
const seller = accounts.find(account => account.role === 'Vendedor');
const photos = ['piston', 'hardware', 'tools', 'wrench'].map(name => `/images/parts-finder-${name}.jpg`);

async function login(page, account = admin) {
  await page.goto('/admin/login');
  await page.locator('#usuario').fill(account.username);
  await page.locator('#password').fill(account.password);
  await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();
  await page.waitForURL(account.role === 'Vendedor' ? '**/vendedor/productos' : '**/admin/productos');
}

test('horizontal sheets open a complete record and four-photo gallery from image and name', async ({ page, request }) => {
  const auth = await request.post('/api/auth/login', { data: { username: admin.username, password: admin.password } });
  expect(auth.ok()).toBeTruthy();
  const headers = { Authorization: `Bearer ${(await auth.json()).token}` };
  const code = `GAL-${Date.now()}`;
  const data = {
    codigo: code, codigoComer: `${code}-COM`, producto: 'Repuesto con cuatro fotografías y ficha completa',
    marcaId: 1, categoryId: 1, descripcion: 'Descripción completa del repuesto.\nIncluye compatibilidad y condiciones de uso.',
    fichaTecnica: JSON.stringify([
      { label: 'Material', value: 'Aluminio' }, { label: 'Compatibilidad', value: 'Hyundai H-100' },
      { label: 'Medidas', value: '120 × 80 mm' }, { label: 'Referencia comercial adicional', value: 'REF-COM-EXTRA' },
      { label: 'Observaciones', value: 'Conservar todas las características registradas.' },
    ]), imagenPrincipal: photos[0], imagen2: photos[1], imagen3: photos[2], imagen4: photos[3], isActive: false,
  };
  const create = await request.post('/api/products', { headers, data });
  expect(create.ok()).toBeTruthy();
  const created = await create.json();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await login(page);
    await page.goto('/admin/productos/destacados');
    const search = page.getByRole('searchbox', { name: 'Buscar productos…' });
    await search.fill(code);
    const article = page.locator('.available-horizontal-product');
    await expect(article).toHaveCount(1);
    await expect(article).toContainText('4');
    const imageButton = article.locator('.available-horizontal-photo');
    await imageButton.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: /Comprar|Consultar con asesor|Aumentar cantidad|Reducir cantidad/ })).toHaveCount(0);
    await expect(dialog.locator('.product-dialog-footer')).toHaveCount(0);
    await expect(dialog.getByRole('heading', { name: data.producto, exact: true })).toBeVisible();
    for (const value of [data.codigo, data.codigoComer, data.descripcion, 'Aluminio', 'Hyundai H-100', '120 × 80 mm', 'REF-COM-EXTRA', 'Conservar todas las características registradas.']) {
      await expect(dialog).toContainText(value);
    }
    await expect(dialog.locator('.product-identifiers').filter({ hasText: 'Activo' })).toContainText('No');
    await expect(dialog.locator('.product-specifications > div')).toHaveCount(5);
    const thumbs = dialog.getByRole('group', { name: 'Fotos del producto' }).getByRole('button');
    await expect(thumbs).toHaveCount(4);
    for (let index = 0; index < photos.length; index++) {
      await thumbs.nth(index).click();
      await expect(dialog.locator('.product-dialog-photo img')).toHaveAttribute('src', new RegExp(photos[index].replaceAll('.', '\\.') + '$'));
      await expect(thumbs.nth(index)).toHaveAttribute('aria-pressed', 'true');
      await expect(dialog.getByRole('status')).toHaveText(`Foto ${index + 1} de 4`);
      await expect.poll(() => dialog.locator('.product-dialog-photo img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
      const geometry = await dialog.evaluate(element => {
        const photo = element.querySelector('.product-dialog-photo').getBoundingClientRect();
        const info = element.querySelector('.product-dialog-information').getBoundingClientRect();
        const rail = element.querySelector('.product-dialog-thumbnails').getBoundingClientRect();
        return { topDifference: Math.abs(photo.top - info.top), bottomDifference: Math.abs(photo.bottom - info.bottom),
          railContained: rail.top >= photo.top - 1 && rail.bottom <= photo.bottom + 1,
          fit: getComputedStyle(element.querySelector('.product-dialog-photo img')).objectFit };
      });
      expect(geometry.topDifference).toBeLessThan(1);
      expect(geometry.bottomDifference).toBeLessThan(1);
      expect(geometry.railContained).toBe(true);
      expect(geometry.fit).toBe('contain');
    }
    await dialog.getByRole('button', { name: 'Imagen siguiente' }).click();
    await expect(dialog.getByRole('status')).toHaveText('Foto 1 de 4');
    await dialog.getByRole('button', { name: 'Imagen anterior' }).click();
    await expect(dialog.getByRole('status')).toHaveText('Foto 4 de 4');
    await dialog.locator('.product-dialog-information').evaluate(element => { element.scrollTop = element.scrollHeight; });
    await expect(dialog.locator('.product-specifications > div').last()).toBeVisible();
    await dialog.locator('.product-dialog-information').evaluate(element => { element.scrollTop = 0; });
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    await page.screenshot({ path: '../docs/available-horizontal-modal-desktop.png' });
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(imageButton).toBeFocused();
    await article.getByRole('button', { name: data.producto, exact: true }).click();
    await expect(dialog).toBeVisible();
    for (const width of [768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
      await dialog.getByRole('button', { name: 'Ver imagen 2', exact: true }).click();
      await expect(dialog.locator('.product-dialog-photo img')).toHaveAttribute('src', new RegExp(photos[1].replaceAll('.', '\\.') + '$'));
    }
    await page.screenshot({ path: '../docs/available-horizontal-modal-mobile.png' });
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    await page.keyboard.press('Escape');
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await page.getByRole('button', { name: 'Limpiar', exact: true }).click();
    await expect(article).toHaveCount(12);
    await page.screenshot({ path: '../docs/available-horizontal-desktop.png', fullPage: true });
    await page.setViewportSize({ width: 390, height: 1000 });
    await page.screenshot({ path: '../docs/available-horizontal-mobile.png', fullPage: true });
    expect(errors).toEqual([]);
  } finally {
    const remove = await request.delete(`/api/products/${created.id}`, { headers });
    expect(remove.ok()).toBeTruthy();
  }
});

test('seller can browse horizontal sheets and open product images without edit actions', async ({ page }) => {
  await login(page, seller);
  await page.goto('/vendedor/productos/destacados');
  const first = page.locator('.available-horizontal-product').first();
  await expect(first).toBeVisible();
  await first.locator('.available-horizontal-photo').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog').getByRole('button', { name: /Guardar|Eliminar|Editar/ })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.evaluate(() => { document.documentElement.classList.add('dark'); document.documentElement.dataset.theme = 'dark'; });
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});
