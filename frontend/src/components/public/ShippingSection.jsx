import { Link } from 'react-router-dom'
import { BRAND } from '../../app/brand.js'
import { IconArrowRight, IconBox, IconCheck, IconRoute, IconShield, IconWhatsApp } from './PublicIcons.jsx'
import { whatsappHref } from './contact.js'
import { usePublicSiteSettings } from '../../hooks/usePublicSiteSettings'
import { resolveMediaUrl } from '../../utils/mediaUrl'

const BENEFITS = [
  [IconRoute, 'Agencia a tu elección', 'Coordinamos el despacho de tus repuestos mediante la agencia de carga de tu preferencia (como Flores, Marvisur, Shalom o Cruz del Sur) con salidas diarias desde Lima hacia todo el territorio nacional.'],
  [IconShield, 'Confirmamos compatibilidad antes de enviar', 'Verificamos la aplicación técnica, código, precio y disponibilidad de tu repuesto (Foton, JAC, Yutong, Isuzu, Toyota, etc.) para garantizar que recibas la pieza exacta que tu unidad necesita.'],
  [IconBox, 'Seguimiento directo de tu pedido', 'Te mantenemos informado en todo momento. Te enviamos la foto de tu mercadería embalada y la guía de remisión de la agencia para que rastrees tu envío hasta que llegue a tu taller.']
]

export default function ShippingSection() {
  const { pageContent } = usePublicSiteSettings()
  const photo = pageContent.shippingImage
  return (
    <section className={`pf-shipping${photo ? '' : ' pf-shipping--text-only'}`} id="envios" aria-labelledby="pf-envios">
      <div className="pf-container pf-shipping__inner">
        {photo && <figure className="pf-shipping__photo">
          <img src={resolveMediaUrl(photo.imageUrl)} alt={photo.alt} loading="lazy" width="1200" height="800" />
        </figure>}
        <div className="pf-shipping__copy">
          <h2 className="pf-shipping__title" id="pf-envios">De Ate a tu taller.<br />Tú eliges el destino.</h2>
          <p className="pf-shipping__lead">Coordinamos el envío de tus repuestos automotrices y componentes para camiones pesados a todas las provincias del Perú. Primero confirmamos la compatibilidad exacta de la pieza con la marca de tu vehículo; después, gestionamos la agencia y el despacho rápido contigo.</p>
          <div className="pf-shipping__benefits">
            {BENEFITS.map(([Icon, title, text]) => (
              <div className="pf-shipping__benefit" key={title}>
                <span className="pf-shipping__benefit-icon"><Icon /></span>
                <div><h3>{title}</h3><p>{text}</p></div>
              </div>
            ))}
          </div>
          <div className="pf-shipping__actions">
            <a className="pf-btn pf-btn--primary" href={whatsappHref('Hola, quiero cotizar un envío a provincia.')} target={BRAND.phone ? '_blank' : undefined} rel={BRAND.phone ? 'noopener noreferrer' : undefined}>
              <IconWhatsApp /> Cotizar mi envío
            </a>
            <Link className="pf-btn pf-btn--outline" to="/repuestos">Ver catálogo <IconArrowRight /></Link>
          </div>
          <p className="pf-shipping__note"><IconCheck /> La agencia, el costo y el plazo se confirman según el destino.</p>
        </div>
      </div>
    </section>
  )
}
