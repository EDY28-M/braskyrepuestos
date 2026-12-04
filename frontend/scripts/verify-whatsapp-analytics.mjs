import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { chromium, expect } from '@playwright/test'

const base = process.env.BRASKY_TEST_BASE_URL || 'https://braksyrepuestos.com'
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  const accepted = []
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => {
    const url = new URL(response.url())
    if (!url.hostname.endsWith('google-analytics.com') || url.pathname !== '/g/collect') return
    for (const body of (response.request().postData() || '').split('\n')) {
      const parameters = new URLSearchParams(url.search)
      for (const [key, value] of new URLSearchParams(body)) parameters.set(key, value)
      if (parameters.get('tid') !== 'G-2QRYTL6EXY' || parameters.get('en') !== 'whatsapp_click') continue
      assert(!parameters.has('ep.link_url'), 'Never include WhatsApp phone numbers or message queries')
      accepted.push({
        event: parameters.get('en'),
        button_location: parameters.get('ep.button_location'),
        button_text: parameters.get('ep.button_text'),
        link_domain: parameters.get('ep.link_domain'),
        page_location: parameters.get('dl'),
        status: response.status(),
      })
    }
  })
  // Cancel the external navigation after the application's document listener.
  // This verifies tracking without opening WhatsApp or sending any messages.
  await page.addInitScript(() => {
    const cancelExternal = event => {
      const link = event.target?.closest?.('a[href]')
      if (link && new URL(link.href, location.href).origin !== location.origin) event.preventDefault()
    }
    window.addEventListener('click', cancelExternal)
    window.addEventListener('auxclick', cancelExternal)
  })
  const commands = () => page.evaluate(() => (window.dataLayer || [])
    .filter(item => item[0] === 'event' && item[1] === 'whatsapp_click')
    .map(item => item[2]))
  const checks = []
  const click = async (selector, expectedLocation, keyboard = false) => {
    const before = (await commands()).length
    const link = page.locator(selector).first()
    if (keyboard) {
      await link.focus()
      await page.keyboard.press('Enter')
    } else {
      await link.click()
    }
    const after = await commands()
    assert.equal(after.length, before + 1, selector)
    assert.equal(after.at(-1).button_location, expectedLocation, selector)
    assert.equal(after.at(-1).send_to, 'G-2QRYTL6EXY')
    assert(after.at(-1).button_text)
    checks.push({ selector, location: expectedLocation, keyboard })
  }

  await page.goto(base, { waitUntil: 'networkidle' })
  await click('.pf-header a[href^="https://wa.me/"]', 'header')
  await click('.pf-wa', 'floating_button')
  await click('.pf-footer__cta', 'footer', true)
  await click('.pf-shipping a[href^="https://wa.me/"]', 'shipping')
  await click('.pf-contact a[href^="https://wa.me/"]', 'contact')
  await page.locator('.pf-product').first().hover()
  await click('.pf-product__quote', 'product_card')
  await expect.poll(() => accepted.length, { timeout: 20000 }).toBe(6)

  await page.locator('.pf-header__nav a[href="/repuestos"]').click()
  await click('.pf-filters a[href^="https://wa.me/"]', 'catalog_filters')
  await page.locator('.pf-product__title').first().click()
  await click('.pf-detail__purchase a[href^="https://wa.me/"]', 'product_detail')
  await expect.poll(() => accepted.length, { timeout: 20000 }).toBe(8)

  await page.setViewportSize({ width: 390, height: 900 })
  await page.getByRole('button', { name: 'Abrir menú', exact: true }).click()
  await click('.pf-drawer a[href^="https://wa.me/"]', 'mobile_menu')
  await expect.poll(() => accepted.length, { timeout: 20000 }).toBe(9)

  const countBefore = (await commands()).length
  await page.evaluate(() => {
    const fake = document.createElement('a')
    fake.href = 'https://example.com/?target=wa.me'
    fake.textContent = 'Not WhatsApp'
    document.body.append(fake)
    fake.click()
    fake.href = 'https://wa.me/000?text=must-not-be-tracked'
    fake.addEventListener('click', event => event.preventDefault())
    fake.click()
    fake.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 2 }))
    fake.remove()
  })
  assert.equal((await commands()).length, countBefore, 'Other domains, cancelled clicks and right-clicks must not count')

  await page.goto(base + '/admin/login', { waitUntil: 'networkidle' })
  await page.evaluate(() => {
    window.__testWhatsAppEvents = []
    window.gtag = (...args) => window.__testWhatsAppEvents.push(args)
    const link = document.createElement('a')
    link.href = 'https://wa.me/000'
    document.body.append(link)
    link.click()
    link.remove()
  })
  assert.equal(await page.evaluate(() => window.__testWhatsAppEvents.length), 0)
  assert.equal(accepted.length, 9)
  assert(accepted.every(hit => hit.status >= 200 && hit.status < 300))
  assert.deepEqual(errors, [])
  const result = { event: 'whatsapp_click', measurementId: 'G-2QRYTL6EXY', checks, accepted, negativeChecks: true, privateExcluded: true, errors }
  writeFileSync('../docs/analytics/whatsapp-verification.json', JSON.stringify(result, null, 2))
  console.log(JSON.stringify(result, null, 2))
} finally {
  await browser.close()
}
