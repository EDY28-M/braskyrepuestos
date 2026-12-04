// Read-only production smoke check. Credentials remain in the protected env file.
import fs from 'node:fs'
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'

const base = 'https://braksyrepuestos.com'
const output = '../docs/verified-fixes-20261028'
const env = Object.fromEntries(fs.readFileSync('/etc/brasky/api.env', 'utf8').split('\n')
  .filter(line => line.includes('=') && !line.trim().startsWith('#'))
  .map(line => { const index = line.indexOf('='); return [line.slice(0, index), line.slice(index + 1).replace(/^["']|["']$/g, '')] }))
const report = { readonly: true, checks: [], errors: [], layouts: [] }
const browser = await chromium.launch()
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  await context.route(/https:\/\/(www\.googletagmanager\.com|[^/]*google-analytics\.com)\//, route => route.abort())
  const api = context.request
  const login = await api.post(base + '/api/auth/login', { data: { username: env.Seed__AdminUsername || 'admin', password: env.Seed__AdminPassword } })
  expect(login.status()).toBe(200)
  const { token } = await login.json()
  const headers = { Authorization: `Bearer ${token}` }
  const products = await (await api.get(base + '/api/products', { headers })).json()
  expect(products.length).toBe(20)
  const catalog = await (await api.get(base + '/api/products/public/active?pageSize=100')).json()
  expect(catalog.total).toBe(14)
  assert(!catalog.items.some(item => /freno/i.test(item.producto)))
  const compatible = await (await api.get(base + '/api/products/public/active?q=fabricante')).json()
  assert(compatible.items.some(item => item.id === 1))
  const categories = await (await api.get(base + '/api/products/public/categories')).json()
  for (const name of ['Embrague', 'Caja de cambios', 'Diferencial']) expect(categories.find(item => item.name === name).productCount).toBe(0)
  report.checks.push('Production: 20 records preserved, 14 published, no brake products, compatibility search works and public category counts match publication')

  const page = await context.newPage()
  page.on('pageerror', error => report.errors.push(error.message))
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto(base)
    await expect(page.locator('.pf-product__title').first()).toBeVisible()
    const card = page.locator('.pf-product').first()
    const path = await card.locator('.pf-product__title').getAttribute('href')
    const message = new URL(await card.locator('.pf-product__quote').getAttribute('href'))
    expect(message.pathname).toBe('/51960268264')
    assert(message.searchParams.get('text').includes('Enlace: ' + base + path))
    const tiles = await page.locator('.pf-cat__title').allTextContents()
    assert(tiles.every(name => categories.find(category => category.name === name)?.productCount > 0))
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.goto(base + path)
    await expect(page.locator('.pf-detail__purchase a[href^="https://wa.me/"]').first()).toBeVisible()
    for (const href of await page.locator('.pf-detail a[href^="https://wa.me/"]').evaluateAll(links => links.map(link => link.href))) {
      assert(new URL(href).searchParams.get('text').includes('Enlace: ' + base + path))
    }
    report.layouts.push({ surface: 'public home and product', width, overflow: false })
  }
  report.checks.push('Production desktop/mobile: correct product URLs in WhatsApp, populated home categories and no horizontal overflow')

  await context.addInitScript(value => sessionStorage.setItem('brasky:token', value), token)
  await page.goto(base + '/admin/productos/editar/1')
  await expect(page.getByRole('button', { name: 'Subir imagen', exact: true })).toBeVisible()
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 1000 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const upload = page.getByRole('button', { name: 'Subir imagen', exact: true })
    expect(await upload.evaluate(button => button.getBoundingClientRect().right <= button.parentElement.getBoundingClientRect().right + 1)).toBe(true)
    report.layouts.push({ surface: 'product editor', width, overflow: false })
  }
  await page.evaluate(() => document.documentElement.classList.add('dark'))
  await page.screenshot({ path: `${output}/production-editor-dark.png`, fullPage: true })
  await page.goto(base + '/admin/personalizacion')
  await expect(page.getByRole('heading', { name: 'Personalización de página', exact: true })).toBeVisible()
  report.checks.push('Production admin: existing editor and personalization load; local photo control fits 320/390/1440 px; no production catalog edits made by the smoke test')
  expect(report.errors).toEqual([])
} catch (error) {
  report.failure = error.message
  process.exitCode = 1
} finally {
  fs.writeFileSync(`${output}/production.json`, JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
  await browser.close()
}
