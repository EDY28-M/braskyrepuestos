import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { chromium, expect } from '@playwright/test'

const base = process.env.BRASKY_TEST_BASE_URL || 'https://braksyrepuestos.com'
const measurementId = 'G-2QRYTL6EXY'
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const page = await browser.newPage()
  const hits = []
  const scripts = []
  const scriptUrls = []
  const documents = []
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => {
    const url = new URL(response.url())
    if (response.request().resourceType() === 'document' && url.origin === base) documents.push(url.pathname)
    if (url.hostname === 'www.googletagmanager.com' && url.pathname === '/gtag/js' && url.searchParams.get('id') === measurementId) {
      scripts.push(response.status())
      scriptUrls.push(response.url())
    }
    if (!url.hostname.endsWith('google-analytics.com') || url.pathname !== '/g/collect') return
    const request = response.request()
    for (const body of (request.postData() || '').split('\n')) {
      const parameters = new URLSearchParams(url.search)
      for (const [key, value] of new URLSearchParams(body)) parameters.set(key, value)
      if (parameters.get('tid') !== measurementId) continue
      hits.push({
        event: parameters.get('en'),
        location: parameters.get('dl'),
        title: parameters.get('dt'),
        referrer: parameters.get('dr'),
        status: response.status(),
      })
    }
  })
  const views = () => hits.filter(hit => hit.event === 'page_view')

  const initial = await page.goto(base, { waitUntil: 'networkidle' })
  assert.match(await initial.text(), /<head>[\s\S]*?gtag\/js\?id=G-2QRYTL6EXY[\s\S]*?<\/head>/)
  await expect.poll(() => views().length, { timeout: 20000 }).toBe(1)
  await page.locator('.pf-header__nav a[href="/repuestos"]').click()
  await expect.poll(() => views().length, { timeout: 20000 }).toBe(2)
  await page.locator('.pf-product__title').first().waitFor()
  const productPath = await page.locator('.pf-product__title').first().getAttribute('href')
  await page.locator('.pf-product__title').first().click()
  await expect.poll(() => views().length, { timeout: 20000 }).toBe(3)
  await page.locator('.pf-header__nav a[href="/repuestos"]').click()
  await expect.poll(() => views().length, { timeout: 20000 }).toBe(4)
  await page.waitForLoadState('networkidle')
  assert.deepEqual(views().map(hit => hit.location), [base + '/', base + '/repuestos', base + productPath, base + '/repuestos'])
  assert(views().every(hit => hit.status >= 200 && hit.status < 300))
  assert.deepEqual(scripts, [200], JSON.stringify({ scriptUrls, documents, views: views() }))

  const publicViews = [...views()]
  for (const path of ['/admin/login', '/admin/reset-password?token=ga4-verification', '/vendedor/productos']) {
    const response = await page.goto(base + path, { waitUntil: 'networkidle' })
    assert.doesNotMatch(await response.text(), /G-2QRYTL6EXY|GTM-KKMQM4LD/)
    assert.equal(await page.evaluate(() => typeof window.gtag), 'undefined')
  }
  assert.equal(views().length, 4)
  assert.deepEqual(scripts, [200])
  assert.deepEqual(errors, [])
  const result = { measurementId, scripts, pageViews: publicViews, privateTracking: false, errors }
  writeFileSync('../docs/analytics/ga4-verification.json', JSON.stringify(result, null, 2))
  console.log(JSON.stringify(result, null, 2))
} finally {
  await browser.close()
}
