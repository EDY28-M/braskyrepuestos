let lastPageLocation = ''

function isPrivatePage(url) {
  return url.hostname.startsWith('admin.') || /^\/(admin|vendedor|login)(\/|$)/.test(url.pathname)
}

export function trackPublicPageView(title) {
  const current = new URL(window.location.href)
  if (isPrivatePage(current)) return

  // Anchors are sections of the same page. Query changes can select a new catalog view.
  current.hash = ''
  if (current.href === lastPageLocation) return

  let referrer = lastPageLocation || document.referrer
  if (referrer) {
    try {
      const previous = new URL(referrer)
      previous.hash = ''
      referrer = isPrivatePage(previous) ? '' : previous.href
    } catch {
      referrer = ''
    }
  }

  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({
    event: 'braksy_page_view',
    page_location: current.href,
    page_path: current.pathname + current.search,
    page_title: title || document.title,
    page_referrer: referrer,
  })
  lastPageLocation = current.href
}

const WHATSAPP_LOCATIONS = [
  ['.pf-product__quote', 'product_card'],
  ['.pf-wa', 'floating_button'],
  ['.pf-drawer', 'mobile_menu'],
  ['.pf-header', 'header'],
  ['.pf-footer', 'footer'],
  ['.pf-detail', 'product_detail'],
  ['.pf-filters', 'catalog_filters'],
  ['.pf-shipping', 'shipping'],
  ['.pf-contact', 'contact'],
  ['.pf-catalog__empty', 'catalog_empty'],
]

export function initializeWhatsAppTracking() {
  if (window.__braskyWhatsAppTracking) return () => {}

  const handleClick = event => {
    if (event.defaultPrevented || (event.type === 'click' && event.button !== 0)
      || (event.type === 'auxclick' && event.button !== 1)) return
    const current = new URL(window.location.href)
    if (isPrivatePage(current) || typeof window.gtag !== 'function') return
    const link = event.target?.closest?.('a[href]')
    if (!link) return

    const destination = new URL(link.href, current)
    const isWhatsApp = destination.protocol === 'whatsapp:'
      || (['http:', 'https:'].includes(destination.protocol)
        && (destination.hostname === 'wa.me' || destination.hostname === 'whatsapp.com'
          || destination.hostname.endsWith('.whatsapp.com')))
    if (!isWhatsApp) return

    const buttonLocation = WHATSAPP_LOCATIONS.find(([selector]) => link.closest(selector))?.[1] || 'other'
    window.gtag('event', 'whatsapp_click', {
      send_to: 'G-2QRYTL6EXY',
      button_location: buttonLocation,
      button_text: (link.getAttribute('aria-label') || link.textContent || 'WhatsApp').replace(/\s+/g, ' ').trim().slice(0, 100),
      link_domain: destination.hostname || 'whatsapp',
      page_location: current.origin + current.pathname,
      page_title: document.title,
    })
  }

  // Delegation covers links added by lazy pages, filters and the mobile menu.
  window.__braskyWhatsAppTracking = handleClick
  document.addEventListener('click', handleClick)
  document.addEventListener('auxclick', handleClick)
  return () => {
    document.removeEventListener('click', handleClick)
    document.removeEventListener('auxclick', handleClick)
    if (window.__braskyWhatsAppTracking === handleClick) delete window.__braskyWhatsAppTracking
  }
}
