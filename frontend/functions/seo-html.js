import { getPublicProductMedia } from '../src/components/public/productMedia.js'
import { getProductUrl, getCatalogUrl, toSlug } from '../src/utils/slugUtils.js'
import { homeSeo, productSeo, catalogSeo, organizationSchema, hasUnindexableFilters, safeJson, NOINDEX, CATALOG_PAGE_SIZE } from '../src/lib/publicSeo.js'

export let SITE = 'https://braksyrepuestos.com'
export let API = 'http://127.0.0.1:5080/api'
let ttl = 15_000
let snapshot
let snapshotAt = 0
let pendingSnapshot
const requests = new Map()
export function configureSeo(env = {}) {
  SITE = (env.BRASKY_SITE_URL || SITE).replace(/\/$/, '')
  API = (env.BRASKY_API_URL || API).replace(/\/$/, '')
  ttl = Math.max(0, Number(env.SEO_CACHE_MS ?? 15_000))
  snapshot = undefined; snapshotAt = 0; pendingSnapshot = undefined; requests.clear()
}
export { toSlug, getProductUrl as productPath, safeJson }
export const nameOf = item => item?.name || item?.Name || item?.nombre || item?.Nombre || ''
export const idOf = item => Number(item?.id ?? item?.Id) || null
export function escapeHtml(value) { return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') }
export const escapeAttr = escapeHtml

async function readJson(endpoint, missingAllowed = false) {
  const key = `${API}${endpoint}`
  const cached = requests.get(key)
  if (cached && Date.now() - cached.at < ttl) return cached.data
  const response = await fetch(key, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(5000) })
  if (response.status === 404 && missingAllowed) return null
  if (!response.ok) throw new Error(`Public API unavailable (${response.status})`)
  const data = await response.json()
  if (requests.size >= 300) requests.delete(requests.keys().next().value)
  requests.set(key, { at: Date.now(), data })
  return data
}

export async function loadPublicData() {
  if (snapshot && Date.now() - snapshotAt < ttl) return snapshot
  if (pendingSnapshot) return pendingSnapshot
  pendingSnapshot = (async () => {
    const [categories, brands, settings] = await Promise.all([
      readJson('/products/public/categories'), readJson('/products/public/brands'), readJson('/site-settings/public'),
    ])
    if (!Array.isArray(categories) || !Array.isArray(brands)) throw new Error('Invalid public catalog metadata')
    const products = []
    for (let page = 1; page <= 1000; page++) {
      const data = await readJson(`/products/public/active?page=${page}&pageSize=100`)
      if (!Array.isArray(data.items)) throw new Error('Invalid public product response')
      products.push(...data.items)
      if (products.length >= data.total || data.items.length < 100) break
      if (page === 1000) throw new Error('Catalog exceeds the configured SSR snapshot limit')
    }
    snapshotAt = Date.now()
    snapshot = { categories, brands, settings, products, at: snapshotAt }
    return snapshot
  })()
  try { return await pendingSnapshot } finally { pendingSnapshot = undefined }
}

function paged(items, page = 1, pageSize = CATALOG_PAGE_SIZE) {
  return { items: items.slice((page - 1) * pageSize, page * pageSize), total: items.length, page, pageSize, totalPages: Math.ceil(items.length / pageSize) }
}
function productQueryKey({ page = 1, pageSize = CATALOG_PAGE_SIZE, q = '', categoryId = null, brandIds } = {}) {
  return ['public-products', { page, pageSize, q, categoryId, brandIds }]
}
function baseEntries(data) {
  const entries = [[['public-categories'], data.categories], [['public-brands'], data.brands], [['public-site-settings'], data.settings]]
  entries.push([['public-featured-products', { page: 1, pageSize: 20 }], paged(data.products.filter(product => product.isFeatured), 1, 20)])
  for (const category of data.categories) entries.push([productQueryKey({ pageSize: 8, categoryId: idOf(category) }), paged(data.products.filter(product => product.categoryId === idOf(category)), 1, 8)])
  for (const brand of data.brands.slice(0, 4)) entries.push([productQueryKey({ pageSize: 8, brandIds: String(idOf(brand)) }), paged(data.products.filter(product => product.marcaId === idOf(brand)), 1, 8)])
  return entries
}
export function shouldIntercept(pathname) { return !/^\/(?:admin|vendedor|login|api|assets)(?:\/|$)/.test(pathname) && !/\.[a-z0-9]{1,8}$/i.test(pathname) }
const number = value => /^\d+$/.test(value || '') && Number(value) > 0 && Number.isSafeInteger(Number(value)) ? Number(value) : null
function suffixId(value) { return number(String(value).match(/-(\d+)$/)?.[1]) }
function redirect(path) { return { status: 301, redirectTo: path } }

export async function buildSeo(input) {
  const url = input instanceof URL ? input : new URL(input || '/', SITE)
  const originalPath = url.pathname
  const path = originalPath.replace(/\/+$/, '') || '/'
  const parts = path.split('/').filter(Boolean)
  const data = await loadPublicData()
  const entries = baseEntries(data)
  const result = (meta, extra = {}) => ({ ...meta, canonical: meta.canonicalPath ? `${SITE}${meta.canonicalPath}` : undefined, status: 200, kind: 'catalog', entries, at: data.at, organization: organizationSchema(SITE), ...extra })
  const notFound = () => result({ title: 'Página no encontrada | BRAKSY Repuestos', description: 'La página solicitada no está disponible. Consulta el catálogo de repuestos de BRAKSY en Lima.', robots: NOINDEX }, { status: 404, kind: 'notFound' })
  if (path !== originalPath) return redirect(path + url.search)
  if (['/nosotros', '/envios-provincias', '/contacto'].includes(path)) return redirect('/#' + ({ '/nosotros': 'empresa', '/envios-provincias': 'envios', '/contacto': 'contacto' }[path]))

  let productId
  if (/^\/productos\/\d+$/.test(path)) productId = number(parts[1])
  else if (parts[0] === 'repuestos' && parts.length >= 2 && parts.length <= 4) productId = suffixId(parts.at(-1)) || (parts.length === 2 ? number(parts[1]) : null)
  else if (parts.length === 3) productId = suffixId(parts[2])
  if (productId) {
    const product = await readJson(`/products/public/${productId}`, true)
    if (!product) return notFound()
    const canonical = getProductUrl(product)
    if (path !== canonical) return redirect(canonical + url.search)
    entries.push([['public-product', productId], product])
    return result(productSeo(product, { site: SITE, images: getPublicProductMedia(product).images }), { kind: 'product', product })
  }
  if (path === '/') return result(homeSeo(SITE), { kind: 'home' })
  if (path !== '/repuestos' && !path.startsWith('/repuestos/') && !['/productos', '/catalogo'].includes(path)) return notFound()
  if (parts.length > 3) return notFound()

  let category = null, brand = null, invalid = false
  if (parts[0] === 'repuestos' && parts.length === 2) {
    category = data.categories.find(item => toSlug(nameOf(item)) === parts[1])
    if (!category) {
      brand = data.brands.find(item => toSlug(nameOf(item)) === parts[1])
      if (brand) return redirect(getCatalogUrl({ brandName: nameOf(brand) }) + url.search)
      invalid = true
    }
  } else if (parts[0] === 'repuestos' && parts.length === 3) {
    if (parts[1] === 'marcas') { brand = data.brands.find(item => toSlug(nameOf(item)) === parts[2]); invalid = !brand }
    else {
      category = data.categories.find(item => toSlug(nameOf(item)) === parts[1])
      brand = data.brands.find(item => toSlug(nameOf(item)) === parts[2])
      invalid = !category || !brand
    }
  }
  const legacyCategory = url.searchParams.get('categoria')
  const rawBrands = url.searchParams.get('marca') || url.searchParams.get('brandIds') || ''
  const brandIds = rawBrands.split(',').map(number).filter(Boolean)
  if (legacyCategory || brandIds.length === 1 || ['/productos', '/catalogo'].includes(path)) {
    const selectedCategory = legacyCategory ? data.categories.find(item => idOf(item) === number(legacyCategory)) : category
    const selectedBrand = brandIds.length === 1 ? data.brands.find(item => idOf(item) === brandIds[0]) : brand
    if ((legacyCategory && !selectedCategory) || (brandIds.length === 1 && !selectedBrand)) return notFound()
    const params = new URLSearchParams(url.search)
    params.delete('categoria')
    if (brandIds.length <= 1) { params.delete('marca'); params.delete('brandIds') }
    const target = getCatalogUrl({ categoryName: nameOf(selectedCategory), brandName: nameOf(selectedBrand) }) + (params.size ? `?${params}` : '')
    if (target !== path + url.search) return redirect(target)
  }
  const rawPage = url.searchParams.get('page')
  const page = rawPage === null ? 1 : number(rawPage)
  if (!page || page > 100_000 || invalid) return notFound()
  if (rawPage === '1' || (rawPage !== null && String(page) !== rawPage)) {
    const params = new URLSearchParams(url.search); params.delete('page'); if (page > 1) params.set('page', String(page))
    return redirect(path + (params.size ? `?${params}` : ''))
  }
  const query = (url.searchParams.get('q') || '').trim()
  if (query.length > 200) return notFound()
  const listingParams = new URLSearchParams({ page: String(page), pageSize: String(CATALOG_PAGE_SIZE) })
  if (category) listingParams.set('categoryId', String(idOf(category)))
  const selectedBrandIds = brand ? String(idOf(brand)) : brandIds.length ? brandIds.join(',') : undefined
  if (selectedBrandIds) listingParams.set('brandIds', selectedBrandIds)
  if (query) listingParams.set('q', query)
  const listing = await readJson(`/products/public/active?${listingParams}`)
  if (page > Math.max(1, Math.ceil(listing.total / CATALOG_PAGE_SIZE))) return notFound()
  entries.push([productQueryKey({ page, q: query, categoryId: idOf(category), brandIds: selectedBrandIds }), listing])
  const meta = catalogSeo({ site: SITE, categoryName: nameOf(category), brandName: nameOf(brand), page, total: listing.total, products: listing.items, search: query, filtered: hasUnindexableFilters(url.searchParams) || brandIds.length > 1 })
  return result(meta, { category, brand, listing, page, query })
}

export async function resolveLegacyRedirect(url) { return (await buildSeo(url)).redirectTo || null }
export function applySeoToHtml(html, seo) {
  let output = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(seo.title || 'BRAKSY Repuestos')}</title>`)
  const meta = (name, content, property = false) => {
    const attribute = property ? 'property' : 'name'
    const tag = `<meta ${attribute}="${name}" content="${escapeAttr(content)}" />`
    const pattern = new RegExp(`<meta\\s+${attribute}=["']${name}["'][^>]*>`, 'i')
    output = pattern.test(output) ? output.replace(pattern, () => tag) : output.replace('</head>', () => `${tag}\n</head>`)
  }
  meta('description', seo.description || '')
  meta('robots', seo.robots || 'index, follow, max-image-preview:large')
  meta('og:type', seo.kind === 'product' ? 'product' : 'website', true)
  for (const [name, value] of [['title', seo.title], ['description', seo.description], ['url', seo.canonical || SITE], ['image', seo.ogImage || `${SITE}/images/editorial/hero-parts.webp`], ['site_name', 'BRAKSY Repuestos'], ['locale', 'es_PE']]) meta(`og:${name}`, value, true)
  for (const [name, value] of [['card', 'summary_large_image'], ['title', seo.title], ['description', seo.description], ['image', seo.ogImage || `${SITE}/images/editorial/hero-parts.webp`]]) meta(`twitter:${name}`, value)
  output = output.replace(/<link\s+rel=["']canonical["'][^>]*>/gi, '')
  if (seo.canonical) output = output.replace('</head>', () => `<link rel="canonical" href="${escapeAttr(seo.canonical)}" />\n</head>`)
  for (const [id, value] of [['site-jsonld', seo.organization], ['page-jsonld', seo.jsonLd]]) if (value) output = output.replace('</head>', () => `<script type="application/ld+json" id="${id}">${safeJson(value)}</script>\n</head>`)
  return output
}
