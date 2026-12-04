// Uses a restored, isolated database. Never run mutations against production.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium, expect } from '@playwright/test'

const base = 'http://127.0.0.1:5184'
const location = fs.readFileSync('/var/backups/brasky/verification-location', 'utf8').trim()
const credentials = JSON.parse(fs.readFileSync(`${location}/credentials.json`, 'utf8'))
const output = '../docs/verified-fixes-20261028'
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
  const sellerHeaders = { Authorization: `Bearer ${seller}` }
  const catalog = await (await api.get(base + '/api/products/public/active?pageSize=100')).json()
  expect(catalog.total).toBe(14)
  assert(!catalog.items.some(product => /freno/i.test(product.producto)))
  expect(catalog.items.find(product => product.codigo === 'BK-00017').categoryName).toBe('Motor')
  expect(catalog.items.find(product => product.codigo === 'BK-00018').categoryName).toBe('Motor')
  for (const id of [2, 7, 12]) expect((await api.get(base + `/api/products/public/${id}`)).status()).toBe(404)
  const categories = await (await api.get(base + '/api/categories/public')).json()
  for (const name of ['Motor', 'Embrague', 'Caja de cambios', 'Diferencial']) assert(categories.some(category => category.name === name))
  for (const name of ['Embrague', 'Caja de cambios', 'Diferencial']) expect(categories.find(category => category.name === name).productCount).toBe(0)
  assert(!categories.some(category => /freno/i.test(category.name)))
  const all = await (await api.get(base + '/api/products', { headers })).json()
  expect(all.length).toBe(20)
  for (const id of [4, 9, 14]) expect(all.find(product => product.id === id).isActive).toBe(false)
  report.checks.push('Catalog excludes three brake products; all 20 records and prior inactive states remain; category corrections are exact')

  expect((await api.get(base + '/api/products')).status()).toBe(401)
  expect((await api.post(base + '/api/site-settings/images', { headers: sellerHeaders, multipart: { file: { name: 'photo.png', mimeType: 'image/png', buffer: fs.readFileSync('public/brand/braksy-blanco-compact.png') } } })).status()).toBe(403)
  expect((await api.post(base + '/api/site-settings/images', { headers, multipart: { file: { name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('<script>invalid image</script>') } } })).status()).toBe(400)
  report.checks.push('Existing authentication and upload role/file validation remain enforced')

  const page = await context.newPage()
  page.on('pageerror', error => report.errors.push(error.message))
  await page.goto(base)
  await expect(page.locator('.pf-product__quote').first()).toBeVisible()
  const card = page.locator('.pf-product').first()
  const path = await card.locator('.pf-product__title').getAttribute('href')
  const cardLink = new URL(await card.locator('.pf-product__quote').getAttribute('href'))
  expect(cardLink.pathname).toBe('/51960268264')
  assert(cardLink.searchParams.get('text').includes('Enlace: ' + base + path))
  await page.goto(base + path)
  await expect(page.locator('.pf-detail__purchase a[href^="https://wa.me/"]').first()).toBeVisible()
  const detailLinks = await page.locator('.pf-detail a[href^="https://wa.me/"]').evaluateAll(links => links.map(link => link.href))
  assert(detailLinks.length >= 2)
  for (const href of detailLinks) assert(new URL(href).searchParams.get('text').includes('Enlace: ' + base + path))
  report.checks.push('Product card and both detail WhatsApp messages carry their own product URL')

  await context.addInitScript(value => sessionStorage.setItem('brasky:token', value), token)
  await page.setViewportSize({ width: 390, height: 900 })
  await page.goto(base + '/admin/productos/crear')
  await page.getByLabel('Código', { exact: true }).fill('QA-20261028')
  await page.getByLabel('Código comercial', { exact: true }).fill('QA-COM-20261028')
  await page.getByLabel('Nombre del producto', { exact: true }).fill('Repuesto de prueba aislada')
  await page.getByLabel('Marca', { exact: true }).selectOption('1')
  await page.getByLabel('Categoría', { exact: true }).selectOption('1')
  const image = page.getByLabel('Archivo de imagen del producto', { exact: true })
  await image.setInputFiles({ name: 'invalid.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') })
  await expect(page.locator('.editor-error')).toContainText('PNG, JPG o WebP')
  await page.route('**/api/site-settings/images', async route => {
    await new Promise(resolve => setTimeout(resolve, 400))
    await route.continue()
  })
  await image.setInputFiles('public/brand/braksy-blanco-compact.png')
  await expect(page.getByRole('button', { name: /Guardando/ })).toBeDisabled()
  await expect(page.locator('.image-preview img')).toHaveCount(1)
  const uploaded = await page.locator('.image-preview img').getAttribute('src')
  assert(uploaded.startsWith('/api/site-settings/images/'))
  expect((await api.get(base + uploaded)).status()).toBe(200)
  await expect(page.getByRole('button', { name: 'Guardar producto', exact: true })).toBeEnabled()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.setViewportSize({ width: 320, height: 900 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  expect(await page.getByRole('button', { name: 'Subir imagen', exact: true }).evaluate(button => button.getBoundingClientRect().right <= button.parentElement.getBoundingClientRect().right + 1)).toBe(true)
  await page.setViewportSize({ width: 390, height: 900 })
  await page.screenshot({ path: `${output}/product-upload-mobile.png`, fullPage: true })
  const created = page.waitForResponse(response => response.url().endsWith('/api/products') && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'Guardar producto', exact: true }).click()
  const response = await created
  expect(response.status()).toBe(201)
  let product = await response.json()
  expect(product.imagenPrincipal).toBe(uploaded)
  await page.goto(base + `/admin/productos/editar/${product.id}`)
  await expect(page.locator('.image-preview img')).toHaveAttribute('src', uploaded)
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.screenshot({ path: `${output}/product-upload-desktop.png`, fullPage: true })
  report.checks.push('Mobile product form uploads local photo, blocks saving during upload, saves and reloads it; existing layout stays within viewport')

  product = { ...product, fichaTecnica: JSON.stringify([{ label: 'Modelo compatible', value: 'CompatQA987X' }]) }
  expect((await api.put(base + `/api/products/${product.id}`, { headers, data: product })).status()).toBe(200)
  const search = await (await api.get(base + '/api/products/public/active?q=CompatQA987X')).json()
  assert(search.items.some(item => item.id === product.id))
  expect((await api.put(base + `/api/products/${product.id}`, { headers: sellerHeaders, data: product })).status()).toBe(403)
  expect((await api.delete(base + `/api/products/${product.id}`, { headers })).ok()).toBe(true)
  report.checks.push('A term found only in compatibility now returns its product; seller remains read-only; product CRUD works')

  for (const [route, data, key] of [['categories', { name: 'Categoría QA temporal', description: 'Prueba aislada', isActive: true }, 'name'], ['nombremarcas', { nombre: 'Marca QA temporal', isActive: true }, 'nombre']]) {
    const result = await api.post(base + '/api/' + route, { headers, data })
    expect(result.status()).toBe(201)
    const item = await result.json()
    expect((await api.put(base + `/api/${route}/${item.id}`, { headers, data: { ...data, [key]: data[key] + ' editada' } })).ok()).toBe(true)
    expect((await api.delete(base + `/api/${route}/${item.id}`, { headers })).ok()).toBe(true)
  }
  expect((await api.get(base + '/api/site-settings', { headers })).status()).toBe(200)
  report.checks.push('Existing category and brand CRUD and page personalization access work against the real .NET API')
  expect(report.errors).toEqual([])
} catch (error) {
  report.failure = error.message
  process.exitCode = 1
} finally {
  fs.writeFileSync(`${output}/integration.json`, JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
  await browser.close()
}
