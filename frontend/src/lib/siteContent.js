// Defaults preserve the published page before its first customization.
export const DEFAULT_PAGE_CONTENT = {
  banners: [
    { id: 'parts', imageUrl: '/images/editorial/hero-parts.webp', mobileImageUrl: '/images/editorial/hero-parts-mobile.webp', alt: 'Repuestos para tu vehículo', buttonText: 'Ver catálogo', link: '/repuestos', layout: 'default' },
    { id: 'transmission', imageUrl: '/images/editorial/hero-transmission.webp', mobileImageUrl: '/images/editorial/hero-transmission-mobile.webp', alt: 'Piezas para seguir en movimiento', buttonText: 'Explorar líneas', link: '/repuestos', layout: 'default' },
    { id: 'shipping', imageUrl: '/images/editorial/shipping-editorial.webp', mobileImageUrl: '/images/editorial/shipping-editorial-mobile.webp', alt: 'Tu repuesto llega hasta donde estás', buttonText: 'Ver envíos', link: '/#envios', layout: 'shipping' },
  ],
  companyPhotos: [
    { id: 'parts', imageUrl: '/images/editorial/hero-parts.webp', alt: 'Composición ilustrativa de repuestos para transporte liviano y pesado', caption: 'Repuestos para tu vehículo' },
    { id: 'transmission', imageUrl: '/images/editorial/hero-transmission.webp', alt: 'Composición ilustrativa de embrague y transmisión', caption: 'Embrague y transmisión' },
    { id: 'shipping', imageUrl: '/images/editorial/shipping-editorial.webp', alt: 'Preparación ilustrativa de un repuesto para despacho', caption: 'Preparación y envío de repuestos' },
  ],
  shippingImage: { id: 'peru', imageUrl: '/images/editorial/envios-peru.webp', alt: 'Ilustración del mapa del Perú con rutas de envío, camión y paquetes', caption: '' },
}

export const SITE_SETTINGS_REVISION_KEY = 'brasky:site-settings-revision'
export const configuredLogo = url => url && !url.endsWith('/braksy-original.png') ? url : ''

export function pageContentOf(settings) {
  return settings?.pageContent ?? settings?.PageContent ?? DEFAULT_PAGE_CONTENT
}

export function validatePageSettings(settings) {
  const content = settings.pageContent
  if (content.banners.length > 12 || content.companyPhotos.length > 6) return 'Puedes publicar hasta 12 banners y 6 imágenes de empresa.'
  for (const [index, banner] of content.banners.entries()) {
    if (!banner.imageUrl) return `Sube la imagen del banner ${index + 1}.`
    if (!banner.alt.trim()) return `Describe la imagen del banner ${index + 1}.`
    if (!banner.buttonText.trim()) return `Escribe el texto del botón del banner ${index + 1}.`
    if (!/^\/(?!\/)[a-zA-Z0-9/\-_.~?=&%#]*$/.test(banner.link) || banner.link.length > 300) return `El destino del banner ${index + 1} debe ser una ruta como /repuestos o /#envios.`
  }
  for (const [index, photo] of content.companyPhotos.entries()) {
    if (!photo.imageUrl || !photo.alt.trim()) return `Completa la imagen y descripción de empresa ${index + 1}.`
  }
  if (content.shippingImage && (!content.shippingImage.imageUrl || !content.shippingImage.alt.trim())) return 'Completa la imagen y descripción de envíos.'
  return null
}
