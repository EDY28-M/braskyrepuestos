import { BRAND } from '../../app/brand.js'
import { IconArrowUpRight, IconCheck, IconMail, IconMapPin, IconPhone, IconWhatsApp } from './PublicIcons.jsx'
import { whatsappHref } from './contact.js'

export default function ContactSection() {
  const mapUrl = BRAND.mapUrl || ''
  const embedUrl = BRAND.mapEmbedUrl || ''

  return (
    <section className="pf-contact" id="contacto" aria-labelledby="pf-contacto">
      <div className="pf-container pf-contact__grid">
        <div className="pf-contact__copy">
          <span className="pf-contact__eyebrow">Visítanos o escríbenos</span>
          <h2 className="pf-contact__title" id="pf-contacto">Ven al almacén en Ate</h2>
          <p className="pf-contact__text">
            Coordina tu visita, revisa la pieza con el equipo y llévate el repuesto el mismo día.
            Si estás en provincia, despachamos por la agencia que prefieras.
          </p>
          <div className="pf-contact__actions">
            <a
              className="pf-btn pf-btn--primary"
              href={whatsappHref('Hola, quiero coordinar una visita al almacén.')}
              target={BRAND.phone ? '_blank' : undefined}
              rel={BRAND.phone ? 'noopener noreferrer' : undefined}
            >
              <IconWhatsApp /> Escribir por WhatsApp
            </a>
            {mapUrl ? (
              <a className="pf-btn pf-btn--light" href={mapUrl} target="_blank" rel="noopener noreferrer">
                Cómo llegar <IconArrowUpRight />
              </a>
            ) : null}
          </div>
          <div className="pf-contact__facts">
            <p className="pf-contact__fact"><IconMapPin /> {BRAND.address || 'Ate, Lima · Referencia Puruchuco'}</p>
            <p className="pf-contact__fact"><IconPhone /> {BRAND.phone || 'Escríbenos por WhatsApp para coordinar'}</p>
            <p className="pf-contact__fact"><IconMail /> {BRAND.email || 'Atención directa por WhatsApp'}</p>
            <p className="pf-contact__fact"><IconCheck /> Lun a sábado · coordina tu visita por WhatsApp</p>
          </div>
        </div>

        <div className="pf-map">
          {embedUrl ? (
            <iframe
              title="Ubicación de BRAKSY Repuestos en Ate, Lima"
              src={embedUrl}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, filter: 'grayscale(1) contrast(1.05)' }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <>
              <span className="pf-map__label">Almacén central</span>
              <span className="pf-map__pin" aria-hidden="true" />
            </>
          )}
          <div className="pf-map__card">
            <b>BRAKSY Repuestos · Ate, Lima</b>
            <span>Referencia Puruchuco · Atención a talleres y flotas</span>
            {mapUrl ? (
              <a className="pf-map__link" href={mapUrl} target="_blank" rel="noopener noreferrer">
                Abrir en Google Maps <IconArrowUpRight />
              </a>
            ) : (
              <a className="pf-map__link" href={whatsappHref('Hola, necesito la ubicación del almacén.')}>
                Pedir ubicación por WhatsApp <IconArrowUpRight />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
