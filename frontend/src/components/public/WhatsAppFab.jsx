import { useEffect, useState } from 'react'
import { BRAND } from '../../app/brand.js'
import { IconWhatsApp } from './PublicIcons.jsx'
import { whatsappHref } from './contact.js'

export default function WhatsAppFab() {
  const [labelDismissed, setLabelDismissed] = useState(false)
  useEffect(() => {
    const dismissLabel = event => { if (event.key === 'Escape') setLabelDismissed(true) }
    document.addEventListener('keydown', dismissLabel)
    return () => document.removeEventListener('keydown', dismissLabel)
  }, [])
  return (
    <a
      className="pf-wa"
      data-label-dismissed={labelDismissed || undefined}
      href={whatsappHref('Hola, quiero cotizar un repuesto.')}
      target={BRAND.phone ? '_blank' : undefined}
      rel={BRAND.phone ? 'noopener noreferrer' : undefined}
      aria-label="Escribir al WhatsApp"
      onMouseEnter={() => setLabelDismissed(false)}
      onFocus={() => setLabelDismissed(false)}
    >
      <span className="pf-wa__label" aria-hidden="true">Escribir al WhatsApp</span>
      <IconWhatsApp size={31} />
    </a>
  )
}
