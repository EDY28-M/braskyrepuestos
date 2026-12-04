import { BRAND } from '../../app/brand.js'
import { IconArrowUpRight, IconMail, IconMapPin, IconPhone, IconWhatsApp } from './PublicIcons.jsx'
import { whatsappHref } from './contact.js'

export default function ContactSection() {
  const mapUrl = BRAND.mapUrl || ''
  const embedUrl = BRAND.mapEmbedUrl || ''

  return (
    <section className="pf-contact" id="contacto" aria-labelledby="pf-contacto">
      <div className="pf-container pf-contact__grid">
        <div className="pf-contact__copy">
          <h2 className="pf-contact__title" id="pf-contacto">Ven al almacén en Ate</h2>
          <p className="pf-contact__text">
            Conversemos sobre el repuesto que necesitas. Confirma la pieza y coordina tu visita con el equipo antes de venir.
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
            {BRAND.phone ? <p className="pf-contact__fact"><IconPhone /> <a href={`tel:+${BRAND.phone}`}>{BRAND.phone.replace(/^(51)(\d{3})(\d{3})(\d{3})$/, '+$1 $2 $3 $4')}</a></p> : null}
            {BRAND.email ? <p className="pf-contact__fact"><IconMail /> <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></p> : null}
          </div>
        </div>

        <div className={`pf-map${embedUrl ? '' : ' pf-map--photo'}`}>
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
              <img className="pf-contact__photo" src="/images/editorial/hero-transmission.webp" alt="Componentes de transmisión, imagen referencial" loading="lazy" width="1500" height="500" />
            </>
          )}
          <div className="pf-map__card">
            <b>BRAKSY Repuestos · Ate, Lima</b>
            <span>Coordina tu visita y solicita la ubicación exacta.</span>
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
