import { Link } from 'react-router-dom'
import { BRAND } from '../../app/brand.js'
import { IconArrowRight, IconCheck, IconWhatsApp } from './PublicIcons.jsx'
import { whatsappHref } from './contact.js'

const STEPS = [
  ['01', 'Encuentra tu repuesto', 'Busca la pieza en el catálogo o compártenos su código, marca y modelo.'],
  ['02', 'Confirma la aplicación', 'Consulta la compatibilidad, el precio y la disponibilidad por WhatsApp.'],
  ['03', 'Coordina el envío', 'Indícanos el destino y la agencia de tu preferencia para cotizar el despacho.'],
  ['04', 'Sigue tu pedido', 'Confirma con el equipo los datos del envío y su seguimiento.']
]

export default function ShippingSection() {
  return (
    <section className="pf-shipping" id="envios" aria-labelledby="pf-envios">
      <div className="pf-container pf-shipping__inner">
        <div>
          <h2 className="pf-shipping__title" id="pf-envios">De Ate a tu taller.<br />Tú eliges el destino.</h2>
          <p className="pf-shipping__lead">Coordinamos el envío de tu repuesto a provincias. Primero confirmamos la pieza; después, la agencia y el despacho contigo.</p>
          <figure className="pf-shipping__photo">
            <img src="/images/editorial/shipping-editorial.webp" alt="Preparación ilustrativa de un repuesto para su envío" loading="lazy" width="1200" height="800" />
            <figcaption>Preparación de pedidos · Imagen referencial</figcaption>
          </figure>
        </div>
        <div className="pf-shipping__process">
          <div className="pf-shipping__steps">
            {STEPS.map(([number, title, text]) => (
              <div className="pf-shipping__step" key={number}>
                <span className="pf-shipping__stepnum">{number}</span>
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
