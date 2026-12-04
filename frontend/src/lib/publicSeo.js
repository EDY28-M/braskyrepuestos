import { getProductUrl, getCatalogUrl } from '../utils/slugUtils.js'
import { parseFichaTecnica } from '../utils/fichaTecnica.js'

export const INDEXABLE = 'index, follow, max-image-preview:large'
export const NOINDEX = 'noindex, follow'
export const CATALOG_PAGE_SIZE = 12
export const absoluteUrl = (path, site) => new URL(path || '/', site).href
const compact = text => String(text || '').replace(/\s+/g, ' ').trim()
export const safeJson = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')

export function organizationSchema(site, phone = '51960268264') {
  return {
    '@context': 'https://schema.org', '@type': 'Organization', '@id': `${site}/#organization`,
    name: 'BRAKSY Repuestos', url: site, logo: `${site}/brand/braksy-original.png`,
    telephone: `+${String(phone).replace(/\D/g, '')}`,
    areaServed: [{ '@type': 'City', name: 'Lima' }, { '@type': 'Country', name: 'Perú' }],
    contactPoint: { '@type': 'ContactPoint', telephone: `+${String(phone).replace(/\D/g, '')}`, contactType: 'sales', availableLanguage: 'es' },
  }
}

export function homeSeo(site) {
  return {
    title: 'Repuestos en Lima para vehículos | BRAKSY Repuestos',
    description: 'Repuestos de motor, embrague, caja de cambios y diferencial para vehículos coreanos, japoneses y chinos. Atención coordinada en Ate, Lima. Cotiza por WhatsApp.',
    canonicalPath: '/', robots: INDEXABLE, ogType: 'website', ogImage: `${site}/images/editorial/hero-parts.webp`,
    jsonLd: { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${site}/#website`, name: 'BRAKSY Repuestos', url: site, inLanguage: 'es-PE', publisher: { '@id': `${site}/#organization` } },
  }
}

export function productSeo(product, { site, images = [] } = {}) {
  if (!product) return { title: 'Repuesto no encontrado | BRAKSY Repuestos', description: 'El repuesto solicitado no está disponible. Consulta el catálogo de BRAKSY.', robots: NOINDEX }
  const name = compact(product.producto)
  const canonicalPath = getProductUrl(product)
  const description = compact(`${name}${product.marcaNombre ? ` ${product.marcaNombre}` : ''}. Código ${product.codigo}. ${product.descripcion || 'Consulta la aplicación y disponibilidad de esta pieza.'} Cotiza en Ate, Lima.`)
  return {
    title: `${name}${product.marcaNombre ? ` ${product.marcaNombre}` : ''} | ${product.codigo} | Lima | BRAKSY`,
    description, canonicalPath, robots: INDEXABLE, ogType: 'product', ogImage: images[0] ? absoluteUrl(images[0], site) : `${site}/images/editorial/hero-parts.webp`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'Product', '@id': `${site}${canonicalPath}#product`, name, sku: product.codigo, description: compact(product.descripcion) || name,
        image: images.map(image => absoluteUrl(image, site)), brand: product.marcaNombre ? { '@type': 'Brand', name: product.marcaNombre } : undefined, category: product.categoryName, url: `${site}${canonicalPath}`,
        additionalProperty: parseFichaTecnica(product.fichaTecnica).filter(row => row.label && row.value).map(row => ({ '@type': 'PropertyValue', name: row.label, value: row.value })) },
      breadcrumbSchema(site, [{ name: 'Inicio', path: '/' }, { name: 'Catálogo', path: '/repuestos' }, { name: product.categoryName, path: getCatalogUrl({ categoryName: product.categoryName }) }, { name, path: canonicalPath }]),
    ],
  }
}

export function breadcrumbSchema(site, items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.filter(item => item.name).map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: absoluteUrl(item.path, site) })) }
}

export function catalogSeo({ site, categoryName = '', brandName = '', page = 1, total = 0, products = [], search = '', invalid = false, filtered = false }) {
  const basePath = getCatalogUrl({ categoryName, brandName })
  const canonicalPath = `${basePath}${page > 1 ? `?page=${page}` : ''}`
  const topic = [categoryName, brandName].filter(Boolean).join(' ')
  const heading = invalid ? 'Listado no encontrado' : `Repuestos${topic ? ` de ${topic}` : ' para vehículos'}`
  return {
    title: `${heading} en Lima${page > 1 ? ` · Página ${page}` : ''} | BRAKSY`,
    description: `${heading} en Ate, Lima. Busca por nombre, código o aplicación, revisa la ficha y cotiza por WhatsApp. Coordina recojo o envío.${page > 1 ? ` Página ${page}.` : ''}`,
    canonicalPath: invalid ? undefined : canonicalPath, robots: invalid || search.trim() || filtered || total === 0 ? NOINDEX : INDEXABLE, ogType: 'website',
    ogImage: `${site}/images/editorial/hero-transmission.webp`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: heading, url: `${site}${canonicalPath}`, inLanguage: 'es-PE', isPartOf: { '@id': `${site}/#website` },
        mainEntity: { '@type': 'ItemList', numberOfItems: products.length, itemListElement: products.map((product, index) => ({ '@type': 'ListItem', position: (page - 1) * CATALOG_PAGE_SIZE + index + 1, name: product.producto, url: absoluteUrl(getProductUrl(product), site) })) } },
      breadcrumbSchema(site, [{ name: 'Inicio', path: '/' }, { name: 'Catálogo', path: '/repuestos' }, ...(topic ? [{ name: topic, path: basePath }] : [])]),
    ],
  }
}

export function hasUnindexableFilters(params) {
  for (const key of params.keys()) if (!['page', 'q', 'gclid', 'dclid', 'fbclid', 'msclkid'].includes(key) && !key.startsWith('utm_')) return true
  return false
}
