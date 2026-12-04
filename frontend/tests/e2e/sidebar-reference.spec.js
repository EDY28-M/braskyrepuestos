import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const accounts = JSON.parse(fs.readFileSync('.demo/credentials.json', 'utf8')).accounts;
async function login(page, role = 'Administrador') {
  const account = accounts.find(value => value.role === role);
  await page.goto('/admin/login');
  await page.locator('#usuario').fill(account.username);
  await page.locator('#password').fill(account.password);
  await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();
  await page.waitForURL(role === 'Vendedor' ? '**/vendedor/productos' : '**/admin/productos');
}
async function measure(page) {
  return page.locator('.brasky-portal-shell').evaluate(shell => {
    const nav = shell.querySelector('[data-slot="sidebar-container"]');
    const main = shell.querySelector('#main-content');
    return { width: shell.getBoundingClientRect().width, nav: nav?.getBoundingClientRect().width,
      gap: nav ? main.getBoundingClientRect().left - nav.getBoundingClientRect().right : null,
      font: getComputedStyle(main).fontFamily, overflow: document.documentElement.scrollWidth > innerWidth,
      colors: [shell, shell.querySelector('.portal-workspace'), main, shell.querySelector('.compact-shell-header'), shell.querySelector('[data-slot="sidebar-inner"]')].filter(Boolean).map(el => getComputedStyle(el).backgroundColor) };
  });
}
async function settings(page) {
  await page.getByRole('button', { name: 'Abrir perfil de usuario', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Ajustes de pantalla', exact: true }).click();
}

test('reference sidebar preserves BRAKSY design, navigation and display preferences', async ({ page }) => {
  test.setTimeout(90000);
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 1920, height: 1000 });
  await login(page);
  await expect(page.locator('[data-slot="sidebar"][data-state="expanded"]')).toBeVisible();
  let result = await measure(page);
  expect(result.width).toBe(1480); expect(result.nav).toBe(236); expect(result.gap).toBe(48);
  expect(result.font).toContain('Geist'); expect(new Set(result.colors).size).toBe(1); expect(result.overflow).toBe(false);
  await page.goto('/admin/resumen');
  await expect(page.getByText('Productos por categoría', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Estado de publicación', { exact: true }).first()).toBeVisible();
  await expect(page.locator('.recharts-pie')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Tu actividad', exact: true })).toHaveCount(0);
  await page.locator('#boot-splash').waitFor({ state: 'detached' });
  await page.locator('.brasky-toast').waitFor({ state: 'detached' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: '../docs/sidebar-corrected-expanded.png', fullPage: true });
  await page.getByRole('button', { name: 'Alternar menú lateral', exact: true }).click();
  result = await measure(page); expect(result.nav).toBe(64); expect(result.gap).toBe(32);
  await page.screenshot({ path: '../docs/sidebar-corrected-collapsed.png', fullPage: true });
  const products = page.getByRole('button', { name: 'Productos', exact: true });
  await products.focus(); await page.keyboard.press('Enter');
  await expect(page.getByRole('menu')).toBeVisible();
  await page.keyboard.press('Escape'); await expect(products).toBeFocused();
  await products.click(); await page.getByRole('menuitem', { name: 'Productos disponibles', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/productos\/destacados$/);
  await expect(page.locator('.available-horizontal-product').first()).toBeVisible();
  await settings(page);
  const wide = page.getByRole('switch', { name: 'Usar todo el ancho de la pantalla', exact: true });
  await expect(wide).not.toBeChecked(); await wide.click();
  await expect(page.locator('.brasky-portal-shell')).toHaveAttribute('data-full-width', 'true');
  expect((await measure(page)).width).toBeGreaterThan(1480);
  await page.keyboard.press('Escape'); await page.reload();
  await expect(page.locator('.brasky-portal-shell')).toHaveAttribute('data-full-width', 'true');
  await expect(page.locator('[data-slot="sidebar"][data-state="collapsed"]')).toBeVisible();
  await settings(page); await wide.click(); await page.keyboard.press('Escape');
  for (const width of [1440, 1280, 1200, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    expect((await measure(page)).overflow).toBe(false);
  }
  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  result = await measure(page); expect(new Set(result.colors).size).toBe(1);
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(axe.violations.map(value => ({ id: value.id, targets: value.nodes.map(n => n.target) }))).toEqual([]);
  expect(errors).toEqual([]);
});

test('seller permissions and mobile navigation keep working', async ({ page }) => {
  await login(page, 'Vendedor');
  await expect(page.getByRole('button', { name: 'Usuarios', exact: true })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Crear producto', exact: true })).toHaveCount(0);
  for (const width of [1024, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const toggle = page.getByRole('button', { name: 'Alternar menú lateral', exact: true });
    await toggle.click();
    const drawer = page.getByRole('dialog', { name: 'Menú de navegación' });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole('link', { name: 'Todos los productos', exact: true })).toBeVisible();
    await expect(drawer.getByText('Usuarios', { exact: true })).toHaveCount(0);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(axe.violations).toEqual([]);
    await page.keyboard.press('Escape'); await expect(drawer).toHaveCount(0); await expect(toggle).toBeFocused();
    expect((await measure(page)).overflow).toBe(false);
  }
  await page.screenshot({ path: '../docs/sidebar-corrected-mobile.png', fullPage: true });
});
