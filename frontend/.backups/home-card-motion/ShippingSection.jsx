import { Link } from 'react-router-dom'
import { BRAND } from '../../app/brand.js'
import { IconArrowRight, IconBox, IconCheck, IconRoute, IconShield, IconWhatsApp } from './PublicIcons.jsx'
import { whatsappHref } from './contact.js'

const BENEFITS = [
  [IconRoute, 'Agencia a tu elección', 'Coordinamos el despacho por la agencia de tu preferencia.'],
  [IconShield, 'Confirmamos antes de enviar', 'Verificamos aplicación, precio y disponibilidad de tu repuesto.'],
  [IconBox, 'Seguimiento de tu pedido', 'Consulta con el equipo los datos del envío y su seguimiento.']
]

export default function ShippingSection() {
  return (
    <section className="pf-shipping" id="envios" aria-labelledby="pf-envios">
      <div className="pf-container pf-shipping__inner">
        <figure className="pf-shipping__photo">
          <img src="/images/editorial/envios-peru.webp" alt="Ilustración del mapa del Perú con rutas de envío, camión y paquetes" loading="lazy" width="1200" height="800" data-reveal />
          <figcaption>Envíos a provincias · Imagen referencial</figcaption>
        </figure>
        <div className="pf-shipping__copy">
          <h2 className="pf-shipping__title" id="pf-envios">De Ate a tu taller.<br />Tú eliges el destino.</h2>
          <p className="pf-shipping__lead">Coordinamos el envío de tu repuesto a provincias. Primero confirmamos la pieza; después, la agencia y el despacho contigo.</p>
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
