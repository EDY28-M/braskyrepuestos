// Integration verification writes only to the isolated API/database at port5182.
import { chromium, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs'

const base = 'http://127.0.0.1:5182'
const output = '/root/proyectos/Brasky/docs/page-customization'
const report = { base, checks: [], errors: [] }
const check = message => { report.checks.push(message); console.log(message) }
const browser = await chromium.launch()
const api = await browser.newContext()
let original, headers
const credentials = role => fs.readFileSync('README.md', 'utf8').split('\n').find(line => line.startsWith(`| ${role} |`)).split('|').map(value => value.trim().replaceAll('`', ''))
const login = async role => {
  const cells = credentials(role)
  const response = await api.request.post(`${base}/api/auth/login`, { data: { username: cells[2], password: cells[3] } })
  expect(response.status()).toBe(200)
  return (await response.json()).token
}
const savePayload = settings => ({ logoUrl: settings.logoUrl, expectedUpdatedAt: settings.updatedAt, pageContent: settings.pageContent })
try {
  await expect.poll(async () => { try { return (await api.request.get(base + '/api/auth/ping')).status() } catch { return 0 } }, { timeout: 15000 }).toBe(200)
  const token = await login('Administrador')
  const sellerToken = await login('Vendedor')
  headers = { Authorization: `Bearer ${token}` }
  const sellerHeaders = { Authorization: `Bearer ${sellerToken}` }
  original = await (await api.request.get(`${base}/api/site-settings`, { headers })).json()
  expect(original.pageContent.banners).toHaveLength(3)
  expect((await api.request.get(`${base}/api/site-settings`)).status()).toBe(401)
  expect((await api.request.get(`${base}/api/site-settings`, { headers: sellerHeaders })).status()).toBe(403)
  expect((await api.request.put(`${base}/api/site-settings`, { headers: sellerHeaders, data: savePayload(original) })).status()).toBe(403)
  const file = { name: 'logo.png', mimeType: 'image/png', buffer: fs.readFileSync('public/brand/braksy-blanco-compact.png') }
  expect((await api.request.post(`${base}/api/site-settings/images`, { headers: sellerHeaders, multipart: { file } })).status()).toBe(403)
  expect((await api.request.post(`${base}/api/site-settings/images`, { multipart: { file } })).status()).toBe(401)
  expect((await api.request.post(`${base}/api/site-settings/images`, { headers, multipart: { file: { name: 'bad.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>') } } })).status()).toBe(400)
  expect((await api.request.put(`${base}/api/site-settings`, { headers, data: { ...savePayload(original), expectedUpdatedAt: '2000-01-01T00:00:00Z' } })).status()).toBe(409)
  const invalid = structuredClone(savePayload(original))
  invalid.pageContent.banners[0].link = 'javascript:alert(1)'
  expect((await api.request.put(`${base}/api/site-settings`, { headers, data: invalid })).status()).toBe(400)
  invalid.pageContent.banners[0].link = '/repuestos'
  invalid.pageContent.banners[0].imageUrl = 'https://example.test/image.png'
  expect((await api.request.put(`${base}/api/site-settings`, { headers, data: invalid })).status()).toBe(400)
  check('API enforces admin permissions, file signatures, internal links, image sources and stale-write conflicts')

  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  await context.addInitScript(value => sessionStorage.setItem('brasky:token', value), token)
  const page = await context.newPage()
  const publicPage = await context.newPage()
  for (const tab of [page, publicPage]) tab.on('pageerror', error => report.errors.push(error.message))
  await publicPage.goto(base)
  await expect(publicPage.locator('.pf-hero__slide')).toHaveCount(3)
  await page.goto(`${base}/admin/productos`)
  await page.getByRole('link', { name: 'Personalización de página', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Personalización de página', exact: true })).toBeVisible()
  await expect(page.locator('.site-banner-editor')).toHaveCount(3)
  const save = page.getByRole('button', { name: 'Guardar cambios', exact: true })
  const section = name => page.getByRole('navigation', { name: 'Apartados de personalización' }).getByRole('button', { name: name === 'Banners' ? /^Banners/ : name, exact: true }).click()
  const upload = async (label, path = 'public/images/editorial/hero-transmission.webp') => {
    await page.getByLabel(label, { exact: true }).and(page.locator('input[type="file"]')).setInputFiles(path)
    await expect(page.locator('.site-image-progress')).toHaveCount(0, { timeout: 20000 })
    await expect(save).toBeEnabled()
  }
  await page.getByLabel('Descripción del banner 1', { exact: true }).fill('Banner personalizado de prueba')
  await upload('Imagen principal del banner 1')
  await page.getByLabel('Texto del botón 1', { exact: true }).fill('Catálogo de prueba')
  await page.getByRole('button', { name: 'Agregar banner', exact: true }).click()
  await save.click()
  await expect(page.getByRole('alert')).toContainText('Sube la imagen del banner 4')
  await upload('Imagen principal del banner 4', 'public/images/editorial/hero-parts.webp')
  await page.getByLabel('Descripción del banner 4', { exact: true }).fill('Banner nuevo de prueba')
  await page.getByRole('button', { name: 'Subir banner 4', exact: true }).click()
  await expect(page.getByLabel('Descripción del banner 3', { exact: true })).toHaveValue('Banner nuevo de prueba')
  await page.getByRole('button', { name: 'Eliminar banner 2', exact: true }).click()
  await expect(page.locator('.site-banner-editor')).toHaveCount(3)
  await page.getByRole('button', { name: 'Cerrar alerta', exact: true }).click().catch(() => {})
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: `${output}/banners-desktop.png`, fullPage: true })

  await section('Empresa')
  await upload('Imagen de empresa 1', 'public/images/editorial/hero-parts.webp')
  await page.getByLabel('Pie de imagen 1', { exact: true }).fill('Empresa personalizada de prueba')
  await page.getByRole('button', { name: 'Eliminar imagen de empresa 3', exact: true }).click()
  await page.getByRole('button', { name: 'Agregar imagen', exact: true }).click()
  await upload('Imagen de empresa 3')
  await page.getByLabel('Descripción de empresa 3', { exact: true }).fill('Empresa nueva de prueba')

  await section('Envíos')
  await upload('Imagen de envíos', 'public/images/editorial/envios-peru.webp')
  await page.getByLabel('Descripción de envíos', { exact: true }).fill('Envíos personalizados de prueba')
  await section('Logo')
  await upload('Logo de la página', 'public/brand/braksy-blanco-compact.png')
  const updatedLogo = await page.locator('.site-image-preview img').getAttribute('src')
  await save.click()
  await expect(page.getByText('Sin cambios pendientes', { exact: true })).toBeVisible()
  await expect(publicPage.locator('.pf-header__logo img')).toHaveAttribute('src', updatedLogo)
  await expect(publicPage.locator('.pf-footer__brand img').first()).toHaveAttribute('src', updatedLogo)
  await expect(publicPage.locator('.pf-hero__slide img').first()).toHaveAttribute('alt', 'Banner personalizado de prueba')
  await expect(publicPage.locator('.pf-gallery__caption').first()).toHaveText('Empresa personalizada de prueba')
  await expect(publicPage.locator('.pf-shipping__photo img')).toHaveAttribute('alt', 'Envíos personalizados de prueba')
  await expect(publicPage.locator('.pf-shipping__photo figcaption')).toHaveCount(0)
  check('Editor uploads, adds, edits, reorders and deletes banners/gallery; shipping and logo update in another already-open public tab')

  const image = await api.request.get(base + updatedLogo)
  expect(image.status()).toBe(200)
  expect(image.headers()['cache-control']).toContain('max-age=31536000, immutable')
  expect(image.headers()['content-type']).toBe('image/webp')
  const conditional = await api.request.get(base + updatedLogo, { headers: { 'If-None-Match': image.headers().etag } })
  expect(conditional.status()).toBe(304)
  await publicPage.waitForFunction(() => sessionStorage.getItem('brasky:public-query-cache:v1:real')?.includes('/api/site-settings/images/'))
  await publicPage.route('**/api/site-settings/public', route => route.abort())
  await publicPage.reload()
  await expect(publicPage.locator('.pf-header__logo img')).toHaveAttribute('src', updatedLogo)
  await expect(publicPage.locator('.pf-hero__slide img').first()).toHaveAttribute('alt', 'Banner personalizado de prueba')
  await publicPage.unroute('**/api/site-settings/public')
  check('Unique immutable image URL, ETag304 and cached public settings survive reload with metadata API unavailable')

  await section('Banners')
  // The banners button includes its count in its accessible name.
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: `${output}/editor-saved-desktop.png`, fullPage: true })
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(axe.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([])
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 900 })
    for (const name of ['Empresa', 'Envíos', 'Logo']) {
      await section(name)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: `${output}/logo-mobile.png`, fullPage: true })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.evaluate(() => document.documentElement.classList.add('dark'))
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: `${output}/logo-dark.png`, fullPage: true })
  check('Desktop/mobile320/390 layout, dark theme and WCAG checks')

  const current = await (await api.request.get(`${base}/api/site-settings`, { headers })).json()
  const empty = { logoUrl: null, expectedUpdatedAt: current.updatedAt, pageContent: { banners: [], companyPhotos: [], shippingImage: null } }
  expect((await api.request.put(`${base}/api/site-settings`, { headers, data: empty })).status()).toBe(200)
  await publicPage.reload()
  await expect(publicPage.locator('.pf-hero')).toHaveCount(0)
  await expect(publicPage.locator('.pf-gallery')).toHaveCount(0)
  await expect(publicPage.locator('.pf-shipping__photo')).toHaveCount(0)
  await expect(publicPage.locator('.pf-shipping__copy')).toBeVisible()
  await expect(publicPage.locator('.pf-header__logo img')).toHaveAttribute('src', '/brand/braksy-blanco-compact.png')
  check('Empty collections safely hide imagery, preserve shipping text and restore original logo')
  expect(report.errors).toEqual([])
  await context.close()
} catch (error) {
  report.failure = error.message
  process.exitCode = 1
} finally {
  if (original && headers) {
    try {
      const current = await (await api.request.get(`${base}/api/site-settings`, { headers })).json()
      const response = await api.request.put(`${base}/api/site-settings`, { headers, data: { ...savePayload(original), expectedUpdatedAt: current.updatedAt } })
      report.restored = response.status() === 200
    } catch { report.restored = false }
  }
  fs.writeFileSync(`${output}/integration-review.json`, JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report))
  await browser.close()
}
