import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium, expect } from '@playwright/test'

const base = process.env.BRASKY_TEST_BASE_URL || 'http://127.0.0.1:5185'
const site = 'https://braksyrepuestos.com'
const output = '../docs/seo-20261028'
const report = { base, checks: [], errors: [], urls: [] }
const browser = await chromium.launch()
try {
  const api = await browser.newContext()
  const get = (path, options) => api.request.get(base + path, { maxRedirects: 0, ...options })
  const index = await get('/sitemap.xml')
  expect(index.status()).toBe(200)
  expect(index.headers()['content-type']).toContain('xml')
  const locs = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1].replaceAll('&amp;', '&'))
  const maps = locs(await index.text())
  expect(maps.length).toBe(2)
  const urls = []
  for (const map of maps) {
    const xml = await get(new URL(map).pathname)
    expect(xml.status()).toBe(200)
    urls.push(...locs(await xml.text()))
  }
  assert(urls.length > 14)
  assert(urls.every(url => url.startsWith(site) && !/admin|vendedor|localhost|orcinversiones|frenos/.test(url)))
  const data = await (await get('/api/products/public/active?pageSize=100')).json()
  const productUrls = urls.filter(url => /-\d+$/.test(url))
  expect(productUrls.length).toBe(data.total)
  for (const url of urls) {
    const parsed = new URL(url)
    const response = await get(parsed.pathname + parsed.search)
    expect(response.status(), url).toBe(200)
    const html = await response.text()
    assert(html.includes(`rel="canonical" href="${url}"`), url)
    assert(/name="robots" content="index, follow/.test(html), url)
    assert(html.includes('data-ssr="public"'), url)
    assert(!html.includes('id="seo-crawler"'), url)
    report.urls.push({ url, status: response.status() })
  }
  report.checks.push(`Dynamic XML sitemap: ${productUrls.length} published products; ${urls.length} canonical, indexable URLs all return HTTP 200`)

  const product = data.items.find(item => item.id === 1) || data.items[0]
  const productPath = new URL(productUrls.find(url => url.endsWith('-' + product.id))).pathname
  const productResponse = await get(productPath)
  const source = await productResponse.text()
  assert(source.includes(product.producto) && source.includes(product.codigo) && source.includes(product.codigoComer))
  assert(!source.includes('Disponibilidad: En stock'))
  const bot = await get(productPath, { headers: { 'User-Agent': 'Googlebot' } })
  const regular = await get(productPath, { headers: { 'User-Agent': 'Mozilla/5.0' } })
  assert.equal(await bot.text(), await regular.text())
  expect((await api.request.head(base + productPath)).status()).toBe(200)
  const notChanged = await get(productPath, { headers: { 'If-None-Match': productResponse.headers().etag } })
  expect(notChanged.status()).toBe(304)
  const gzipResponse = await get(productPath, { headers: { 'Accept-Encoding': 'gzip' } })
  expect((await get(productPath, { headers: { 'Accept-Encoding': 'gzip', 'If-None-Match': `"another-version", ${gzipResponse.headers().etag}` } })).status()).toBe(304)
  report.checks.push('Product name, both codes and content are in the initial HTML; Googlebot and regular visitors get identical pages; HEAD/ETag work')

  const redirects = new Map([
    ['/productos/' + product.id, productPath], ['/repuestos/' + product.id, productPath],
    ['/repuestos/equivocada/marca/antiguo-' + product.id, productPath],
    ['/repuestos/', '/repuestos'], ['/repuestos?page=1', '/repuestos'],
    ['/repuestos?categoria=1', '/repuestos/motor'], ['/repuestos/hyundai', '/repuestos/marcas/hyundai'],
    ['/nosotros', '/#empresa'], ['/contacto', '/#contacto'],
  ])
  for (const [path, target] of redirects) { const response = await get(path); expect(response.status(), path).toBe(301); expect(response.headers().location).toBe(target) }
  for (const path of ['/no-existe', '/productos/999999', '/repuestos/motor/hyundai/inexistente-999999', '/repuestos/motor/marca-inexistente', '/repuestos/inexistente/toyota', '/repuestos/sistema-de-frenos', '/repuestos?page=999', '/repuestos?page=abc']) {
    const response = await get(path)
    expect(response.status(), path).toBe(404)
    expect(response.headers()['x-robots-tag']).toContain('noindex')
  }
  for (const path of ['/repuestos/diferencial', '/repuestos/embrague', '/repuestos?q=aceite', '/repuestos?q=noexiste', '/repuestos?brandIds=1,2', '/repuestos?sort=code']) {
    const response = await get(path)
    expect(response.status(), path).toBe(200)
    expect(response.headers()['x-robots-tag'], path).toContain('noindex')
    assert(!urls.includes(site + path))
  }
  report.checks.push('Legacy IDs/slugs/filters redirect; unknown, unpublished and removed products return 404; empty categories/search/facets stay outside the index and sitemap')
  const robots = await (await get('/robots.txt')).text()
  assert(robots.includes(site + '/sitemap.xml') && robots.includes('Allow: /api/site-settings/images/'))
  const login = await get('/admin/login')
  expect(login.status()).toBe(200)
  assert(/noindex/.test(await login.text()))
  assert(!/G-2QRYTL6EXY|GTM-KKMQM4LD/.test(await login.text()))

  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } })
  const staticPage = await nojs.newPage()
  await staticPage.goto(base + productPath)
  await expect(staticPage.locator('h1')).toHaveText(product.producto)
  await expect(staticPage.locator('.pf-detail__code')).toContainText(product.codigoComer)
  await expect(staticPage.locator('#boot-splash')).not.toBeVisible()
  await staticPage.screenshot({ path: `${output}/product-no-javascript.png`, fullPage: true })
  await staticPage.goto(base + '/repuestos?page=2')
  await expect(staticPage.locator('.pf-product')).toHaveCount(Math.max(0, data.total - 12))
  await expect(staticPage.locator('a[aria-label="Página anterior"]')).toHaveAttribute('href', '/repuestos')
  report.checks.push('Without JavaScript, product details, WhatsApp links and page 2 remain visible and usable')

  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  await context.route(/https:\/\/(www\.googletagmanager\.com|[^/]*google-analytics\.com)\//, route => route.abort())
  const page = await context.newPage()
  page.on('pageerror', error => report.errors.push(error.message))
  for (const path of ['/', '/repuestos', '/repuestos/motor', '/repuestos/marcas/hyundai', '/repuestos/motor/hyundai', productPath, '/repuestos?page=2']) {
    await page.goto(base + path)
    await expect(page.locator('.pf-site')).toBeVisible()
    await page.waitForFunction(() => !document.getElementById('boot-splash') || document.getElementById('boot-splash').classList.contains('is-hidden'))
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    expect(canonical).toBe(site + path)
    const schemas = await page.locator('script[type="application/ld+json"]').allTextContents()
    assert(schemas.length >= 2)
    for (const schema of schemas) JSON.parse(schema)
  }
  await page.goto(base + '/repuestos')
  await page.getByRole('link', { name: 'Página siguiente', exact: true }).click()
  await expect(page).toHaveURL(base + '/repuestos?page=2')
  await expect(page.locator('.pf-product')).toHaveCount(Math.max(0, data.total - 12))
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', site + '/repuestos?page=2')
  await page.goto(base + productPath)
  await expect(page.locator('.pf-detail__purchase')).toBeVisible()
  const before = await page.locator('.pf-detail__purchase a').first().getAttribute('href')
  await page.getByRole('button', { name: 'Agregar una unidad' }).click()
  const after = await page.locator('.pf-detail__purchase a').first().getAttribute('href')
  assert(before !== after && new URL(after).searchParams.get('text').includes('Cantidad: 2'))
  await page.setViewportSize({ width: 390, height: 900 })
  await page.screenshot({ path: `${output}/product-hydrated-mobile.png`, fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.goto(base + '/repuestos?q=aceite')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await page.locator('.pf-header__logo').click()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /^index/)
  expect(report.errors).toEqual([])
  report.checks.push('Hydration, SPA navigation, pagination URLs/canonicals, structured JSON, WhatsApp quantity and robots updates work on desktop/mobile without runtime errors')
} catch (error) { report.failure = error.message; process.exitCode = 1 }
finally {
  fs.writeFileSync(`${output}/${base.startsWith('https:') ? 'production' : 'staging'}.json`, JSON.stringify(report, null, 2))
  console.log(JSON.stringify({ ...report, urls: `${report.urls.length} verified URLs` }, null, 2))
  await browser.close()
}
