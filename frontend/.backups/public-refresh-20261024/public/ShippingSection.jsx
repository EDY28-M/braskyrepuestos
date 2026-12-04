import { Link } from 'react-router-dom'
import { BRAND } from '../../app/brand.js'
import { IconArrowRight, IconCheck, IconWhatsApp } from './PublicIcons.jsx'
import { whatsappHref } from './contact.js'

const ZONES = [
  ['Lima Metropolitana', 'Entrega en 24 h'],
  ['Norte / Centro / Sur', '24 – 72 h'],
  ['Selva', '3 – 5 días'],
  ['Otras zonas', 'Según agencia']
]

const STEPS = [
  ['01', 'Elige tu repuesto', 'Búscalo en el catálogo o envíanos el código, la marca y el modelo.'],
  ['02', 'Confirma por WhatsApp', 'Verificamos disponibilidad y coordinamos la agencia contigo.'],
  ['03', 'Paga como prefieras', 'Yape, Plin, transferencia o coordina el pago contra entrega.'],
  ['04', 'Recibe y sigue tu pedido', 'Despachamos y te compartimos el código de seguimiento.']
]

const AGENCIES = ['Shalom', 'Flores', 'GRAEL', 'ITTSA', 'Marvisur', 'Palomino', 'Cromotex', 'Línea', 'Movilbus', 'Pacífico del Sur']

export default function ShippingSection() {
  return (
    <section className="pf-shipping" id="envios" aria-labelledby="pf-envios">
      <div className="pf-container pf-shipping__inner">
        <div>
          <span className="pf-shipping__eyebrow">Envíos a provincias</span>
          <h2 className="pf-shipping__title" id="pf-envios">Despacho diario.<br />Tú eliges la agencia.</h2>
          <p className="pf-shipping__lead">
            Entendemos que tu vehículo no puede esperar. Coordinamos el envío desde Ate a la agencia
            de tu preferencia y te acompañamos hasta que la pieza llegue a tu taller.
          </p>

          <div className="pf-shipping__map">
            <div className="pf-route" aria-hidden="true">
              <span className="pf-route__hub" />
              <span className="pf-route__line" />
              <span className="pf-route__line" />
              <span className="pf-route__line" />
              <span className="pf-route__line" />
              <span className="pf-route__node pf-route__node--n">Norte</span>
              <span className="pf-route__node pf-route__node--c">Centro</span>
              <span className="pf-route__node pf-route__node--s">Sur</span>
              <span className="pf-route__node pf-route__node--selva">Selva</span>
            </div>
            <div className="pf-shipping__zones">
              {ZONES.map(([zone, time]) => (
                <div className="pf-zone" key={zone}>
                  <b>{zone}</b>
                  <span>{time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="pf-shipping__steps">
            {STEPS.map(([number, title, text]) => (
              <div className="pf-shipping__step" key={number}>
                <span className="pf-shipping__stepnum">{number}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pf-agencies" aria-label="Agencias de transporte">
            {AGENCIES.map((agency) => <span className="pf-agency" key={agency}>{agency}</span>)}
          </div>

          <div className="pf-shipping__actions">
            <a
              className="pf-btn pf-btn--primary"
              href={whatsappHref('Hola, quiero cotizar un envío a provincia.')}
              target={BRAND.phone ? '_blank' : undefined}
              rel={BRAND.phone ? 'noopener noreferrer' : undefined}
            >
              <IconWhatsApp /> Cotizar mi envío
            </a>
            <Link className="pf-btn pf-btn--outline" to="/repuestos">
              Ver catálogo <IconArrowRight />
            </Link>
          </div>
          <p className="pf-shipping__note">
            <IconCheck /> También trabajamos con otras agencias según tu preferencia y el destino.
          </p>
        </div>
      </div>
    </section>
  )
}
