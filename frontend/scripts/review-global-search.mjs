import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

const base = process.env.BRASKY_REVIEW_URL || 'http://127.0.0.1:5179';
const production = new URL(base).port === '8081';
const stage = production ? 'production' : 'development';
const accounts = JSON.parse(fs.readFileSync(production ? '/var/lib/brasky-demo/credentials.json' : '.demo/credentials.json', 'utf8')).accounts;
const report = { base, errors: [], checks: [], layouts: [], accessibility: [] };
const browser = await chromium.launch();
async function scan(page, name) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  const violations = result.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) }));
  report.accessibility.push({ name, violations });
  expect(violations).toEqual([]);
}
try {
  for (const role of ['Administrador', 'Vendedor']) {
    const account = accounts.find(a => a.role === role);
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    await page.goto(base + '/admin/login');
    await page.locator('#usuario').fill(account.username);
    await page.locator('#password').fill(account.password);
    await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();
    const prefix = role === 'Vendedor' ? '/vendedor' : '/admin';
    await page.waitForURL(`**${prefix}/productos`);
    await expect(page.locator('main h1')).toBeVisible({ timeout: 30000 });
    const products = await page.evaluate(async () => {
      const token = sessionStorage.getItem('brasky:demo:token') || localStorage.getItem('brasky:demo:token');
      return (await fetch('/api/products', { headers: { Authorization: `Bearer ${token}` } })).json();
    });
    const target = products.find(product => product.codigo);
    const input = page.getByRole('combobox', { name: 'Buscar módulos, nombre o código' });
    await input.fill('productos');
    await expect(page.getByRole('listbox', { name: 'Resultados de búsqueda' }).getByRole('option').first()).toContainText('Productos');
    await input.press('ArrowDown');
    await input.press('Enter');
    await expect(page).toHaveURL(new RegExp(prefix + '/productos/destacados$'));
    await expect(page.locator('main h1')).toBeVisible({ timeout: 30000 });
    report.checks.push(`${role}: module keyboard navigation`);
    await input.fill(target.codigo.replace(/[^a-z0-9]/gi, ''));
    await expect(page.getByRole('listbox', { name: 'Resultados de búsqueda' }).getByRole('option').first()).toContainText(target.producto);
    await page.getByRole('listbox', { name: 'Resultados de búsqueda' }).getByRole('option').first().click();
    await expect(page).toHaveURL(new RegExp(prefix + '/productos\\?'));
    await expect(page.locator('tbody')).toContainText(target.producto);
    expect(new URL(page.url()).searchParams.get('search')).toBe(target.codigo);
    report.checks.push(`${role}: code search and actual filtered product`);
    await input.fill(target.codigo.replace(/[^a-z0-9]/gi, ''));
    await page.locator('.search-all-results').click();
    await expect(page.locator('tbody')).toContainText(target.producto);
    expect(new URL(page.url()).searchParams.get('search')).toBe(target.codigo.replace(/[^a-z0-9]/gi, ''));
    report.checks.push(`${role}: unpunctuated code through all-results action`);
    await input.fill(target.producto.split(' ')[0]);
    await expect(page.locator('.search-all-results')).toBeVisible();
    await page.locator('.search-all-results').click();
    expect(new URL(page.url()).searchParams.get('search')).toBe(target.producto.split(' ')[0]);
    await expect(page.locator('tbody')).toContainText(target.producto);
    await input.fill('zzzz_sin_coincidencias_47624');
    await expect(page.getByText('No hay coincidencias. Prueba otro nombre o código.', { exact: true })).toBeVisible();
    await input.press('Escape');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    report.checks.push(`${role}: full search and no-results state`);
    if (role === 'Vendedor') {
      for (const query of ['usuarios', 'crear', 'categorias', 'personalizacion']) {
        await input.fill(query);
        await expect(page.getByRole('listbox', { name: 'Resultados de búsqueda' }).getByRole('option')).toHaveCount(0);
      }
      await input.press('Escape');
      report.checks.push('Vendedor: no unauthorized modules');
    } else {
      await input.fill('CATEGORÍAS');
      await page.getByRole('listbox', { name: 'Resultados de búsqueda' }).getByRole('option').first().click();
      await expect(page).toHaveURL(/\/admin\/categorias$/);
      await expect(page.locator('main h1')).toHaveText('Categorías');
      await input.fill('pro');
      await expect(page.getByRole('listbox', { name: 'Resultados de búsqueda' }).getByRole('option').first()).toBeVisible();
      await page.screenshot({ path: `../docs/screenshots/global-search-${stage}-desktop.png` });
      const fieldBounds = await page.locator('.global-search-field').boundingBox();
      const resultBounds = await page.locator('.global-search-panel').boundingBox();
      await page.screenshot({ path: `../docs/screenshots/global-search-${stage}-dropdown.png`, clip: { x: fieldBounds.x - 3, y: fieldBounds.y - 3, width: Math.max(fieldBounds.width, resultBounds.width) + 6, height: resultBounds.y + resultBounds.height - fieldBounds.y + 6 } });
      await scan(page, 'Search results desktop');
      await input.press('Escape');
    }
    const profile = page.getByRole('button', { name: 'Abrir perfil de usuario', exact: true });
    await profile.click();
    await expect(page.getByRole('region', { name: 'Información de la sesión' })).toContainText(account.email);
    if (role === 'Administrador') {
      await page.locator('.session-panel').screenshot({ path: `../docs/screenshots/global-search-${stage}-profile.png` });
      await scan(page, 'Profile menu');
    }
    await page.getByRole('button', { name: 'Mi perfil', exact: true }).click();
    await expect(page.locator('.profile-details')).toContainText(account.username);
    await expect(page.locator('.profile-details')).toContainText(role);
    await page.keyboard.press('Escape');
    await expect(profile).toBeFocused();
    report.checks.push(`${role}: real profile and Escape focus`);
    if (role === 'Administrador') {
      await page.goto(base + '/admin/productos');
      await expect(page.locator('tbody tr').first()).toBeVisible();
      await profile.click();
      await page.getByRole('button', { name: 'Ajustes de pantalla', exact: true }).click();
      await page.getByRole('checkbox', { name: 'Filas compactas', exact: true }).check();
      await page.getByRole('checkbox', { name: 'Menú lateral reducido', exact: true }).check();
      await expect(page.locator('body')).toHaveAttribute('data-admin-density', 'compact');
      await expect(page.locator('.brasky-shell')).toHaveClass(/sidebar-collapsed/);
      expect(await page.locator('.admin-table td').first().evaluate(element => getComputedStyle(element).paddingTop)).toBe('8px');
      await page.reload();
      await expect(page.locator('body')).toHaveAttribute('data-admin-density', 'compact');
      await expect(page.locator('.brasky-shell')).toHaveClass(/sidebar-collapsed/);
      await profile.click();
      await page.getByRole('button', { name: 'Ajustes de pantalla', exact: true }).click();
      await expect(page.getByRole('checkbox', { name: 'Filas compactas', exact: true })).toBeChecked();
      await page.getByRole('checkbox', { name: 'Filas compactas', exact: true }).uncheck();
      await page.getByRole('checkbox', { name: 'Menú lateral reducido', exact: true }).uncheck();
      await scan(page, 'Display settings');
      await page.keyboard.press('Escape');
      report.checks.push('Administrador: display settings apply and survive reload');
      await page.getByRole('button', { name: 'Abrir avisos del catálogo', exact: true }).click();
      await expect(page.getByRole('region', { name: 'Avisos del catálogo' })).toBeVisible();
      if (products.some(product => !product.imagenPrincipal && !product.imagen2 && !product.imagen3 && !product.imagen4)) {
        await page.locator('.catalog-alerts-panel a').first().click();
        await expect(page).toHaveURL(/filter=borradores/);
        await expect(page.locator('tbody tr').first()).toBeVisible();
      } else await page.keyboard.press('Escape');
      report.checks.push('Administrador: catalog alerts navigate to pending products');
      for (const width of [768, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await input.fill('pro');
        await expect(page.locator('.global-search-panel')).toBeVisible();
        const bounds = await page.locator('.global-search-panel').boundingBox();
        expect(bounds.x).toBeGreaterThanOrEqual(0); expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        report.layouts.push({ width, left: bounds.x, right: bounds.x + bounds.width });
        if (width === 390) await page.screenshot({ path: `../docs/screenshots/global-search-${stage}-mobile.png` });
        await input.press('Escape');
        await profile.click();
        await expect(page.locator('.session-panel')).toBeVisible();
        const profileBounds = await page.locator('.session-panel').boundingBox();
        expect(profileBounds.x).toBeGreaterThanOrEqual(0); expect(profileBounds.x + profileBounds.width).toBeLessThanOrEqual(width);
        await page.keyboard.press('Escape');
      }
      await input.fill('pro'); await scan(page, 'Search results mobile'); await input.press('Escape');
      await page.getByRole('button', { name: 'Abrir menú', exact: true }).click();
      await expect(page.getByRole('dialog', { name: 'Menú principal' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: 'Abrir menú', exact: true })).toBeFocused();
    }
    await profile.click();
    await page.getByRole('region', { name: 'Información de la sesión' }).getByRole('button', { name: 'Cerrar sesión', exact: true }).click();
    await page.waitForURL('**/admin/login');
    report.checks.push(`${role}: logout`);
    await context.close();
  }
  expect(report.errors).toEqual([]);
  console.log(JSON.stringify(report));
} finally {
  fs.writeFileSync(`../docs/global-search-${stage}-review.json`, JSON.stringify(report, null, 2));
  await browser.close();
}
