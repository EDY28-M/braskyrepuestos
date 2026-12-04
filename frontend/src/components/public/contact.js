import { BRAND } from '../../app/brand.js'

export function whatsappHref(message = 'Hola, quiero cotizar un repuesto.') {
  const phone = String(BRAND.phone || '').replace(/\D/g, '')
  if (!phone) return '/#contacto'
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

export const hasWhatsApp = Boolean(String(BRAND.phone || '').replace(/\D/g, ''))
