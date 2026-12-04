import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import { summarizeCatalog } from '../src/features/catalogSummary.js';

const base = process.env.BRASKY_REVIEW_URL || 'http://127.0.0.1:5179';
const production = !new URL(base).port.startsWith('51');
const credentials = process.env.BRASKY_REVIEW_CREDENTIALS || (production ? '/var/lib/brasky-demo/credentials.json' : '.demo/credentials.json');
const account = JSON.parse(fs.readFileSync(credentials, 'utf8')).accounts.find(a => a.role === 'Administrador');
const label = production ? 'production' : 'development';
const report = { base, errors: [], violations: [], layouts: [], cases: [] };
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1150 } });
  const page = await context.newPage();
  page.on('pageerror', error => report.errors.push(error.message));
  await page.goto(base + '/admin/login');
  await page.locator('#usuario').fill(account.username);
  await page.locator('#password').fill(account.password);
  await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();
  await page.waitForURL('**/admin/productos');
  await page.goto(base + '/admin/resumen');
  await page.locator('.recharts-pie').waitFor();
  const products = await page.evaluate(async () => {
    const token = sessionStorage.getItem('brasky:demo:token') || localStorage.getItem('brasky:demo:token');
    const result = await fetch('/api/products', { headers: { Authorization: `Bearer ${token}` } });
    if (!result.ok) throw new Error('Cannot read inventory');
    return result.json();
  });
  const { stats } = summarizeCatalog(products);
  for (const [index, key] of ['total', 'published', 'drafts', 'featured'].entries()) {
    await expect(page.locator('.catalog-metric').nth(index).locator('strong')).toHaveText(stats[key].toLocaleString('es-PE'));
  }
  await expect(page.locator('.admin-symbol').first()).toHaveAttribute('viewBox', '0 0 256 256');
  await page.locator('.recharts-bar-rectangle').first().hover();
  await expect(page.locator('.catalog-chart-tooltip').first()).toBeVisible();
  await page.mouse.move(280, 140);
  await page.getByText('Ver datos por categoría', { exact: true }).click();
  await expect(page.locator('.chart-data table')).toBeVisible();
  await page.getByText('Ver datos por categoría', { exact: true }).click();
  const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  report.violations = scan.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) }));
  await page.locator('.workspace-content').evaluate(e => e.scrollTop = 0);
  await page.screenshot({ path: `../docs/screenshots/dashboard-${label}-desktop.png` });
  for (const width of [1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 960 });
    await page.waitForTimeout(100);
    const layout = await page.evaluate(() => ({ width: innerWidth, document: document.documentElement.scrollWidth, main: document.querySelector('main').clientWidth, mainScroll: document.querySelector('main').scrollWidth }));
    report.layouts.push(layout);
    expect(layout.document).toBeLessThanOrEqual(width);
    expect(layout.mainScroll).toBeLessThanOrEqual(layout.main);
    if (width === 390) {
      await page.locator('.workspace-content').evaluate(e => e.scrollTop = 0);
      await page.screenshot({ path: `../docs/screenshots/dashboard-${label}-mobile-top.png` });
      await page.locator('.publication-pie').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `../docs/screenshots/dashboard-${label}-mobile-charts.png` });
    }
  }
  await page.getByRole('button', { name: 'Abrir menú', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Menú principal' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Abrir menú', exact: true })).toBeFocused();
  await page.setViewportSize({ width: 1440, height: 1150 });
  await page.getByRole('link', { name: /Vista general/ }).focus();
  await page.getByRole('button', { name: 'Colapsar menú' }).click();
  await expect(page.locator('.sidebar-collapsed .desktop-sidebar')).toBeVisible();
  await page.getByRole('button', { name: 'Expandir menú' }).click();
  if (!production) {
    // Exercise chart edge cases through response fixtures without changing demo data.
    for (const [name, fixture] of [
      ['empty', []],
      ['one-published', [{ id: 9001, producto: 'Repuesto', categoryName: 'Motor', isActive: true, imagenPrincipal: '/brand/braksy-original.png' }]],
      ['many-long-categories', Array.from({ length: 12 }, (_, i) => ({ id: 9100 + i, producto: `Repuesto ${i}`, categoryName: `Categoría de componentes de transmisión y accesorios ${i}`, isActive: i % 2 === 0, imagenPrincipal: i % 3 ? '/brand/braksy-original.png' : null }))],
    ]) {
      await page.route(/\/api\/products(?:\?.*)?$/, r => r.fulfill({ json: fixture }));
      await page.reload();
      await expect(page.locator('.catalog-metric').first().locator('strong')).toHaveText(String(fixture.length));
      if (fixture.length) await page.locator('.recharts-pie').waitFor();
      else await expect(page.getByRole('heading', { name: 'Aún no hay productos', exact: true })).toBeVisible();
      report.cases.push(name);
      await page.unroute(/\/api\/products(?:\?.*)?$/);
    }
  }
  expect(report.errors).toEqual([]);
  expect(report.violations).toEqual([]);
  console.log(JSON.stringify(report));
} finally {
  fs.writeFileSync(`../docs/dashboard-${label}-review.json`, JSON.stringify(report, null, 2));
  await browser.close();
}
