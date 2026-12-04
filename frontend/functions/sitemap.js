import { SITE, loadPublicData, escapeHtml, productPath } from './seo-html.js'
import { getCatalogUrl } from '../src/utils/slugUtils.js'
import { getPublicProductMedia } from '../src/components/public/productMedia.js'
import { CATALOG_PAGE_SIZE, absoluteUrl } from '../src/lib/publicSeo.js'

const CHUNK = 10_000
const validTime = value => {
  // The API stores UTC datetimes in MySQL; its serializer may omit the Z suffix.
  const text = String(value || '')
  const utc = text.includes('T') && !/(Z|[+-]\d{2}:?\d{2})$/i.test(text) ? text + 'Z' : text
  const time = new Date(utc).getTime()
  return Number.isFinite(time) ? time : 0
}
function lastmod(products, extra) {
  const max = products.reduce((value, product) => Math.max(value, validTime(product.updatedAt || product.createdAt)), validTime(extra))
  return max ? new Date(max).toISOString() : null
}
function tag(path, modified, images = []) {
  return `<url><loc>${escapeHtml(absoluteUrl(path, SITE))}</loc>${modified ? `<lastmod>${modified}</lastmod>` : ''}${images.map(image => `<image:image><image:loc>${escapeHtml(absoluteUrl(image, SITE))}</image:loc></image:image>`).join('')}</url>`
}
function document(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls.join('')}</urlset>`
}
export function isSitemapPath(path) { return /^\/sitemap(?:-(?:categories|products(?:-\d+)?))?\.xml$/.test(path) }
export async function buildSitemapXml(path) {
  const data = await loadPublicData()
  const chunks = Math.max(1, Math.ceil(data.products.length / CHUNK))
  if (path === '/sitemap.xml') {
    const names = ['/sitemap-categories.xml', ...(chunks === 1 ? ['/sitemap-products.xml'] : Array.from({ length: chunks }, (_, index) => `/sitemap-products-${index + 1}.xml`))]
    return `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${names.map(name => `<sitemap><loc>${SITE}${name}</loc></sitemap>`).join('')}</sitemapindex>`
  }
  if (path === '/sitemap-categories.xml') {
    const groups = new Map([['/repuestos', data.products]])
    for (const product of data.products) {
      for (const route of [getCatalogUrl({ categoryName: product.categoryName }), getCatalogUrl({ brandName: product.marcaNombre }), getCatalogUrl({ categoryName: product.categoryName, brandName: product.marcaNombre })].filter(route => route !== '/repuestos')) {
        if (!groups.has(route)) groups.set(route, [])
        groups.get(route).push(product)
      }
    }
    const urls = [tag('/', lastmod(data.products, data.settings.updatedAt))]
    for (const [route, products] of groups) {
      const pages = Math.max(1, Math.ceil(products.length / CATALOG_PAGE_SIZE))
      for (let page = 1; page <= pages; page++) urls.push(tag(route + (page > 1 ? `?page=${page}` : ''), lastmod(products)))
    }
    return document(urls)
  }
  const match = path.match(/^\/sitemap-products(?:-(\d+))?\.xml$/)
  if (!match) return null
  const chunk = Number(match[1] || 1)
  if (chunk < 1 || chunk > chunks || (match[1] && chunks === 1) || (!match[1] && chunks > 1)) return null
  return document(data.products.slice((chunk - 1) * CHUNK, chunk * CHUNK).map(product => tag(productPath(product), lastmod([product]), getPublicProductMedia(product).images)))
}

export function robotsTxt() {
  return `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /vendedor\nDisallow: /login\nDisallow: /api/\nAllow: /api/site-settings/images/\n\nSitemap: ${SITE}/sitemap.xml\n`
}
