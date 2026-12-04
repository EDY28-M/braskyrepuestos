import { BRAND } from '../../app/brand.js'
import { IconWhatsApp } from './PublicIcons.jsx'
import { whatsappHref } from './contact.js'

export default function WhatsAppFab() {
  return (
    <a
      className="pf-wa"
      href={whatsappHref('Hola, quiero cotizar un repuesto.')}
      target={BRAND.phone ? '_blank' : undefined}
      rel={BRAND.phone ? 'noopener noreferrer' : undefined}
      aria-label="Cotizar por WhatsApp"
      title="Cotizar por WhatsApp"
    >
      <IconWhatsApp size={31} />
    </a>
  )
}
