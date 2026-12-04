// Production check opens local Excel preview only; no import request is sent.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as XLSX from 'xlsx'
import { chromium, expect } from '@playwright/test'
const base = 'https://braksyrepuestos.com'
const output = '../docs/admin-orc-parity-20261028'
const env = Object.fromEntries(fs.readFileSync('/etc/brasky/api.env', 'utf8').split('\n')
  .filter(line => line.includes('=') && !line.trim().startsWith('#'))
  .map(line => { const index = line.indexOf('='); return [line.slice(0, index), line.slice(index + 1).replace(/^["']|["']$/g, '')] }))
const report = { readonly: true, checks: [], errors: [], importRequests: 0 }
const browser = await chromium.launch()
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  await context.route(/https:\/\/(www\.googletagmanager\.com|[^/]*google-analytics\.com)\//, route => route.abort())
  const response = await context.request.post(base + '/api/auth/login', { data: { username: env.Seed__AdminUsername || 'admin', password: env.Seed__AdminPassword } })
  expect(response.status()).toBe(200)
  const { token } = await response.json()
  const products = await (await context.request.get(base + '/api/products', { headers: { Authorization: `Bearer ${token}` } })).json()
  expect(products.length).toBe(20)
  const product = products.find(item => item.id === 1)
  await context.addInitScript(value => sessionStorage.setItem('brasky:token', value), token)
  const page = await context.newPage()
  page.on('pageerror', error => report.errors.push(error.message))
  page.on('request', request => { if (request.method() === 'POST' && request.url().includes('/products/bulk-import')) report.importRequests++ })
  await page.goto(base + '/admin/productos?search=fabricante')
  await expect(page.locator('tbody')).toContainText(product.producto)
  await expect(page.locator('.inventory-match').first()).toBeVisible()
  const global = page.getByRole('combobox', { name: 'Buscar módulos, nombre o código', exact: true })
  await global.fill('fabricante')
  await expect(page.getByRole('listbox', { name: 'Resultados de búsqueda' })).toContainText(product.producto)
  await global.press('Escape')
  report.checks.push('Production list and global admin search both find technical specifications')

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([
    ['Código comercial', 'Marca', 'Categoría', 'Código', 'Producto', 'Destacado'],
    [product.codigoComer, product.marcaNombre, product.categoryName, product.codigo, product.producto, 'Sí'],
  ]), 'Productos')
  await page.getByRole('button', { name: 'Importar', exact: true }).click()
  await page.locator('input[type="file"]').setInputFiles({ name: 'vista-previa.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) })
  await page.getByRole('button', { name: 'Continuar', exact: true }).click()
  await expect(page.getByRole('combobox', { name: 'Destacado', exact: true })).toContainText('Destacado')
  await page.getByRole('button', { name: 'Continuar', exact: true }).click()
  await expect(page.getByLabel('Modo de importación')).toHaveValue('merge')
  await expect(page.getByRole('button', { name: 'Importar 1 productos', exact: true })).toBeEnabled()
  await page.getByLabel('Modo de importación').selectOption('sync')
  await expect(page.getByRole('status').filter({ hasText: 'Se retirarán' })).toContainText('19 productos')
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 1000 })
    const action = page.getByRole('button', { name: 'Sincronizar 1 productos', exact: true })
    expect(await action.evaluate(button => button.getBoundingClientRect().right <= innerWidth)).toBe(true)
  }
  await page.screenshot({ path: `${output}/production-preview.png`, fullPage: true })
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button', { name: 'Importar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Continuar', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
  assert.equal(report.importRequests, 0)
  expect(report.errors).toEqual([])
  report.checks.push('Production mapping, Destacado, merge/sync preview and 320/390/1440 footer work; closing resets the wizard; no import submitted')
} catch (error) {
  report.failure = error.message
  process.exitCode = 1
} finally {
  fs.writeFileSync(`${output}/production.json`, JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
  await browser.close()
}
