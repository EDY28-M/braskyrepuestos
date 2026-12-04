// Mutations are restricted to a restored scratch database, never production.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as XLSX from 'xlsx'
import { chromium, expect } from '@playwright/test'

const base = 'http://127.0.0.1:5184'
const output = '../docs/admin-orc-parity-20261028'
const root = fs.readFileSync('/var/backups/brasky/import-verification-location', 'utf8').trim()
const credentials = JSON.parse(fs.readFileSync(root + '/credentials.json', 'utf8'))
assert.equal(credentials.database, 'BraskyImportVerify20261028')
const report = { isolated: true, checks: [], errors: [] }
const browser = await chromium.launch()
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  await context.route(/https:\/\/(www\.googletagmanager\.com|[^/]*google-analytics\.com)\//, route => route.abort())
  const api = context.request
  const login = async username => {
    const response = await api.post(base + '/api/auth/login', { data: { username, password: credentials.password } })
    expect(response.status()).toBe(200)
    return (await response.json()).token
  }
  const token = await login('admin')
  const seller = await login('vendedor')
  const headers = { Authorization: `Bearer ${token}` }
  const all = async () => (await api.get(base + '/api/products', { headers })).json()
  const get = async id => (await api.get(base + '/api/products/' + id, { headers })).json()
  const initial = await all()
  expect(initial.length).toBe(20)
  const original = initial.find(product => product.id === 1)
  const columns = ['Código comercial', 'Marca', 'Categoría', 'Código', 'Producto', 'Descripción', 'Ficha técnica', 'Imagen principal', 'Activo', 'Destacado']
  const existingRow = [original.codigoComer, original.marcaNombre, original.categoryName, original.codigo, original.producto, 'DescripciónTokenQA', JSON.stringify([{ label: 'Aplicación', value: 'Transmisión ModelQAX519' }]), 'https://invalid.example/replacement.jpg', 'No', 'No']
  const newRow = ['QA-COM-NEW', 'Marca QA nueva', 'Categoría QA nueva', 'QA-NEW', 'Producto QA nuevo', 'Carga masiva QA', 'Aplicación: ModelQAX520', '/images/catalog-reference/oil-filter.webp', 'Sí', 'Sí']
  const invalidRow = ['', 'Toyota', 'Motor', 'QA-INVALID', 'Fila incompleta QA', '', '', '', 'Sí', 'No']
  const excel = (rows, headers = columns, type = 'xlsx') => {
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([headers, ...rows]), 'Productos')
    return XLSX.write(workbook, { type: 'buffer', bookType: type === 'xls' ? 'biff8' : 'xlsx' })
  }
  const fileRequest = (buffer, options = {}, filename = 'catalogo.xlsx') => api.post(base + '/api/products/bulk-import-file', {
    headers, multipart: { file: { name: filename, mimeType: filename.endsWith('.xls') ? 'application/vnd.ms-excel' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer }, ...options },
  })
  await context.addInitScript(value => sessionStorage.setItem('brasky:token', value), token)
  const page = await context.newPage()
  page.on('pageerror', error => report.errors.push(error.message))
  await page.goto(base + '/admin/productos')
  await page.getByRole('button', { name: 'Importar', exact: true }).click()
  await page.locator('input[type="file"]').setInputFiles({ name: 'catalogo.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: excel([existingRow, newRow, invalidRow]) })
  await page.getByRole('button', { name: 'Continuar', exact: true }).click()
  await expect(page.getByRole('combobox', { name: 'Código', exact: true })).toContainText('Código')
  await expect(page.getByRole('combobox', { name: 'Código comercial', exact: true })).toContainText('Código comercial')
  await expect(page.getByRole('combobox', { name: 'Destacado', exact: true })).toContainText('Destacado')
  await page.getByRole('button', { name: 'Continuar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Importar 2 productos', exact: true })).toBeEnabled()
  await expect(page.getByText('Se crearán 1 marcas y 1 categorías nuevas.', { exact: true })).toBeVisible()
  await page.getByLabel('Modo de importación').selectOption('sync')
  await expect(page.getByRole('button', { name: 'Sincronizar 2 productos', exact: true })).toBeDisabled()
  await expect(page.getByRole('status')).toContainText('Se retirarán 19 productos')
  await page.getByLabel('Modo de importación').selectOption('merge')
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 1000 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(await page.getByRole('button', { name: 'Importar 2 productos', exact: true }).evaluate(button => button.getBoundingClientRect().right <= innerWidth)).toBe(true)
    await page.screenshot({ path: `${output}/import-preview-${width}.png`, fullPage: true })
  }
  const pending = page.waitForResponse(response => response.url().includes('/products/bulk-import-file') && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'Importar 2 productos', exact: true }).click()
  const imported = await pending
  expect(imported.status()).toBe(200)
  const result = await imported.json()
  expect(result.imported).toBe(1)
  expect(result.updated).toBe(1)
  expect(result.skipped).toBe(1)
  expect(result.marcasCreated).toBe(1)
  expect(result.categoriasCreated).toBe(1)
  expect(result.removed).toBe(0)
  await expect(page.getByRole('button', { name: 'Ver listado', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Ver listado', exact: true }).click()
  let stored = await all()
  expect(stored.length).toBe(21)
  const updated = await get(original.id)
  expect(updated.imagenPrincipal).toBe(original.imagenPrincipal)
  expect(updated.isActive).toBe(false)
  expect(updated.isFeatured).toBe(false)
  const created = stored.find(product => product.codigo === 'QA-NEW')
  expect(created.isFeatured).toBe(true)
  expect(created.imagenPrincipal).toBe('/images/catalog-reference/oil-filter.webp')
  assert(!stored.some(product => product.codigo === 'QA-INVALID' || product.codigoComer.startsWith('IMP-')))
  report.checks.push('Real browser XLSX import: correct reordered mapping, optional Destacado, new brands/categories, exactly one skipped row, existing photos preserved, 20 prior records retained')

  await page.goto(base + '/admin/productos?search=aplicacion%20transmision%20modelqax519')
  await expect(page.locator('tbody')).toContainText(original.producto)
  await expect(page.locator('.inventory-match')).toContainText('ModelQAX519')
  const globalSearch = page.getByRole('combobox', { name: 'Buscar módulos, nombre o código', exact: true })
  await globalSearch.fill('ModelQAX519')
  await expect(page.getByRole('listbox', { name: 'Resultados de búsqueda' })).toContainText(original.producto)
  await globalSearch.press('Escape')
  await page.getByRole('searchbox', { name: 'Buscar productos', exact: true }).fill('RP1001')
  await expect(page.locator('tbody')).toContainText(original.producto)
  await page.getByRole('searchbox', { name: 'Buscar productos', exact: true }).fill('noexistentemodelo')
  await expect(page.locator('tbody')).not.toContainText(original.producto)
  report.checks.push('Private product search uses AND tokens across description/specifications/codes and shows matching technical rows without accents')

  const row = { codigo: original.codigo, codigoComer: original.codigoComer, producto: original.producto, marcaNombre: original.marcaNombre, categoriaNombre: original.categoryName, descripcion: 'Datos sin cambiar publicación', fichaTecnica: updated.fichaTecnica, imagenPrincipal: '/new-photo-must-not-replace.jpg' }
  const untouchedFlags = await fileRequest(excel([[row.codigoComer, row.marcaNombre, row.categoriaNombre, row.codigo, row.producto]], columns.slice(0, 5), 'xls'), {}, 'catalogo.xls')
  expect(untouchedFlags.status()).toBe(200)
  expect((await get(original.id)).isActive).toBe(false)
  expect((await get(original.id)).isFeatured).toBe(false)
  expect((await get(original.id)).imagenPrincipal).toBe(original.imagenPrincipal)
  const duplicate = await api.post(base + '/api/products/bulk-import', { headers, data: { products: [row, row], autoCreateEntities: true } })
  expect(duplicate.status()).toBe(200)
  expect((await duplicate.json()).duplicates).toBe(1)
  const conflict = await api.post(base + '/api/products/bulk-import', { headers, data: { products: [{ ...row, codigo: 'QA-COLLISION' }] } })
  expect(conflict.status()).toBe(200)
  expect((await conflict.json()).failed).toBe(1)
  const voidRow = await api.post(base + '/api/products/bulk-import', { headers, data: { products: [{ ...row, codigo: 'QA-VOID', codigoComer: 'QA-VOID-COM', producto: 'xxxx anulado' }] } })
  expect(voidRow.status()).toBe(200)
  expect((await voidRow.json()).skipped).toBe(1)
  report.checks.push('XLS and JSON import work; absent publication fields preserve flags; duplicate codes and commercial-code collisions produce row results')

  const beforeRollback = await get(original.id)
  const beforeCount = (await all()).length
  const rollback = await api.post(base + '/api/products/bulk-import', { headers, data: { syncCatalog: true, products: [{ ...row, descripcion: 'THIS MUST ROLLBACK' }, { ...row, codigo: 'QA-BROKEN', codigoComer: '' }] } })
  expect(rollback.status()).toBe(400)
  expect((await get(original.id)).descripcion).toBe(beforeRollback.descripcion)
  expect((await all()).length).toBe(beforeCount)
  const missingColumns = await fileRequest(excel([['one']], ['Producto']))
  expect(missingColumns.status()).toBe(400)
  expect((await fileRequest(Buffer.from('invalid'), {}, 'catalogo.csv')).status()).toBe(400)
  expect((await api.post(base + '/api/products/bulk-import', { headers: { Authorization: `Bearer ${seller}` }, data: { products: [row] } })).status()).toBe(403)
  report.checks.push('Failed synchronization rolls back updates and deletion; invalid columns/extensions and seller imports are rejected')

  const sync = await api.post(base + '/api/products/bulk-import', { headers, data: { syncCatalog: true, products: [row] } })
  expect(sync.status()).toBe(200)
  const synchronized = await sync.json()
  expect(synchronized.removed).toBe(beforeCount - 1)
  assert(synchronized.marcasRemoved > 0 && synchronized.categoriasRemoved > 0)
  expect((await all()).length).toBe(1)
  expect((await get(original.id)).imagenPrincipal).toBe(original.imagenPrincipal)
  const extra = await api.post(base + '/api/products/bulk-import', { headers, data: { products: [{ ...row, codigo: 'QA-EXTRA', codigoComer: 'QA-EXTRA-COM' }] } })
  expect(extra.status()).toBe(200)
  const fileSync = await fileRequest(excel([existingRow]), { syncCatalog: 'true' })
  expect(fileSync.status()).toBe(200)
  expect((await fileSync.json()).removed).toBe(1)
  expect((await all()).length).toBe(1)
  report.checks.push('Explicit JSON and Excel catalog synchronization remove missing products and orphan brands/categories while preserving the retained product photos')
  expect(report.errors).toEqual([])
} catch (error) {
  report.failure = error.message
  process.exitCode = 1
} finally {
  fs.writeFileSync(`${output}/integration.json`, JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
  await browser.close()
}
