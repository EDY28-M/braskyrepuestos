import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const base = process.env.BRASKY_TEST_BASE_URL || 'https://braksyrepuestos.com'
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const page = await browser.newPage()
  const errors = []
  const gtmResponses = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => {
    if (response.url().includes('googletagmanager.com/gtm.js?id=GTM-KKMQM4LD')) {
      gtmResponses.push(response.status())
    }
  })
  const pageViews = () => page.evaluate(() => (window.dataLayer || [])
    .filter(item => item.event === 'braksy_page_view'))

  const response = await page.goto(base, { waitUntil: 'networkidle' })
  const html = await response.text()
  assert.match(html, /<head>[\s\S]*?GTM-KKMQM4LD[\s\S]*?<\/head>/)
  assert.match(html, /<body>\s*<!-- Google Tag Manager \(noscript\) -->\s*<noscript>/)
  await page.waitForFunction(() => window.google_tag_manager?.['GTM-KKMQM4LD'])
  assert.equal((await pageViews()).length, 1)

  await page.locator('.pf-header__nav a[href="/repuestos"]').click()
  await page.waitForFunction(() => window.dataLayer.filter(item => item.event === 'braksy_page_view').length === 2)
  await page.locator('.pf-product__title').first().waitFor()
  const productPath = await page.locator('.pf-product__title').first().getAttribute('href')
  await page.locator('.pf-product__title').first().click()
  await page.waitForFunction(path => window.dataLayer.some(item => item.event === 'braksy_page_view' && item.page_path === path), productPath)
  const productViews = await pageViews()
  assert.equal(productViews.length, 3)
  assert.notEqual(productViews[2].page_title, 'Producto | BRAKSY Repuestos')
  assert.equal(productViews[2].page_referrer, `${base}/repuestos`)

  await page.evaluate(() => { window.location.hash = 'detalle' })
  await page.waitForLoadState('networkidle')
  assert.equal((await pageViews()).length, 3)
  await page.locator('.pf-header__nav a[href="/repuestos"]').click()
  await page.waitForFunction(() => window.dataLayer.filter(item => item.event === 'braksy_page_view').length === 4)
  assert.deepEqual(gtmResponses, [200], 'GTM must load once per document across SPA navigation')

  const publicViews = await pageViews()
  const privateChecks = []
  for (const path of ['/admin/login', '/admin/reset-password?token=analytics-check', '/vendedor/productos']) {
    const privateResponse = await page.goto(base + path, { waitUntil: 'networkidle' })
    assert.equal(privateResponse.status(), 200)
    assert.doesNotMatch(await privateResponse.text(), /GTM-KKMQM4LD/)
    assert.equal(await page.evaluate(() => !!window.google_tag_manager), false)
    privateChecks.push({ path, tagged: false })
  }
  assert.deepEqual(gtmResponses, [200])
  assert.deepEqual(errors, [])

  const noJs = await browser.newContext({ javaScriptEnabled: false })
  const fallback = await noJs.newPage()
  await fallback.goto(base, { waitUntil: 'networkidle' })
  assert.equal(await fallback.locator('iframe[src*="ns.html?id=GTM-KKMQM4LD"]').count(), 1)
  await fallback.goto(base + '/admin/login', { waitUntil: 'networkidle' })
  assert.equal(await fallback.locator('iframe[src*="googletagmanager"]').count(), 0)
  await noJs.close()

  const result = { container: 'GTM-KKMQM4LD', gtmResponses, publicViews, privateChecks, noScriptVerified: true, errors }
  writeFileSync('../docs/analytics/verification.json', JSON.stringify(result, null, 2))
  console.log(JSON.stringify(result, null, 2))
} finally {
  await browser.close()
}
