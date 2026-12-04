import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { configureSeo, buildSeo, applySeoToHtml, safeJson } from '../../functions/seo-html.js'
import { buildSitemapXml, robotsTxt } from '../../functions/sitemap.js'

test('public SEO handles canonical products, listings, search filters, pagination, empty pages and dynamic sitemaps', async () => {
  const products = Array.from({ length: 14 }, (_, index) => ({ id: index + 1, codigo: `BK-${index + 1}`, codigoComer: `RP-${index + 1}`, producto: `Repuesto ${index + 1}`, descripcion: 'Aplicación ModelQA', fichaTecnica: 'Modelo: H100', marcaId: 1, marcaNombre: 'Toyota', categoryId: 1, categoryName: 'Motor', isFeatured: true, imagenPrincipal: '/images/photo.webp', createdAt: '2026-10-20T12:00:00Z', updatedAt: '2026-10-27T12:00:00' }))
  const fixture = http.createServer((request, response) => {
    const url = new URL(request.url, 'http://fixture')
    let data
    if (url.pathname.endsWith('/categories')) data = [{ id: 1, name: 'Motor', productCount: 14 }, { id: 2, name: 'Diferencial', productCount: 0 }]
    else if (url.pathname.endsWith('/brands')) data = [{ id: 1, nombre: 'Toyota' }]
    else if (url.pathname === '/api/site-settings/public') data = { updatedAt: '2026-10-26T12:00:00Z', pageContent: null }
    else if (url.pathname.endsWith('/active')) {
      const items = url.searchParams.get('categoryId') === '2' || url.searchParams.get('q') === 'noexiste' ? [] : products
      const page = Number(url.searchParams.get('page') || 1), pageSize = Number(url.searchParams.get('pageSize') || 12)
      data = { items: items.slice((page - 1) * pageSize, page * pageSize), total: items.length, page, pageSize }
    } else data = products.find(product => url.pathname.endsWith('/' + product.id))
    response.writeHead(data ? 200 : 404, { 'content-type': 'application/json' })
    response.end(JSON.stringify(data || { message: 'not found' }))
  })
  await new Promise(resolve => fixture.listen(0, '127.0.0.1', resolve))
  configureSeo({ BRASKY_SITE_URL: 'https://braksyrepuestos.com', BRASKY_API_URL: `http://127.0.0.1:${fixture.address().port}/api`, SEO_CACHE_MS: '0' })
  try {
    const canonical = '/repuestos/motor/toyota/repuesto-1-1'
    for (const alias of ['/productos/1', '/repuestos/1', '/repuestos/cualquier/marca/antiguo-1', '/motor/toyota/repuesto-1-1']) assert.equal((await buildSeo(alias)).redirectTo, canonical)
    const product = await buildSeo(canonical)
    assert.equal(product.status, 200)
    assert.match(product.title, /BK-1/)
    assert.equal(product.jsonLd[0].mpn, 'RP-1')
    assert.equal(product.jsonLd[0].offers, undefined)
    assert.equal(product.jsonLd[0].additionalProperty[0].value, 'H100')
    assert.equal((await buildSeo('/repuestos/toyota')).redirectTo, '/repuestos/marcas/toyota')
    assert.equal((await buildSeo('/repuestos?categoria=1&marca=1')).redirectTo, '/repuestos/motor/toyota')
    assert.equal((await buildSeo('/repuestos?page=1')).redirectTo, '/repuestos')
    assert.equal((await buildSeo('/repuestos/')).redirectTo, '/repuestos')
    assert.equal((await buildSeo('/repuestos?page=2')).canonical, 'https://braksyrepuestos.com/repuestos?page=2')
    assert.equal((await buildSeo('/repuestos?page=2')).listing.items.length, 2)
    for (const route of ['/inexistente', '/productos/99999', '/repuestos/motor/marca-inexistente', '/repuestos/inexistente/toyota', '/repuestos?page=999', '/repuestos?page=-1', '/repuestos?page=abc']) assert.equal((await buildSeo(route)).status, 404, route)
    for (const route of ['/repuestos/diferencial', '/repuestos?q=noexiste', '/repuestos?q=ModelQA', '/repuestos?brandIds=1,2', '/repuestos?sort=code']) assert.match((await buildSeo(route)).robots, /^noindex/, route)
    const tracked = await buildSeo('/repuestos?utm_source=google&gclid=test')
    assert.equal(tracked.canonical, 'https://braksyrepuestos.com/repuestos')
    assert.match(tracked.robots, /^index/)
    const index = await buildSitemapXml('/sitemap.xml')
    assert.match(index, /sitemap-products.xml/)
    const listing = await buildSitemapXml('/sitemap-categories.xml')
    assert.match(listing, /repuestos\?page=2/)
    assert.doesNotMatch(listing, /diferencial/)
    const xml = await buildSitemapXml('/sitemap-products.xml')
    assert.equal((xml.match(/<url>/g) || []).length, 14)
    assert.match(xml, /2026-10-27T12:00:00.000Z/)
    assert.match(xml, /image:loc/)
    products.pop()
    assert.equal(((await buildSitemapXml('/sitemap-products.xml')).match(/<url>/g) || []).length, 13)
    assert.match(robotsTxt(), /Allow: \/api\/site-settings\/images\//)
  } finally { await new Promise(resolve => fixture.close(resolve)) }
})

test('SEO serializes data safely and adds missing social metadata without replacement-string interpolation', () => {
  const title = 'Pieza $& </script><script>malicious()</script>'
  const html = applySeoToHtml('<html><head><title>Old</title></head><body></body></html>', { title, description: title, jsonLd: { name: title } })
  assert.match(html, /Pieza \$&amp;/)
  assert.doesNotMatch(html, /<script>malicious/)
  assert.match(html, /property="og:title"/)
  assert.match(html, /name="twitter:card"/)
  assert.doesNotMatch(safeJson({ value: '</script><img src=x>' }), /</)
})
