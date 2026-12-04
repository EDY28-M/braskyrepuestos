import { BRAND } from '../../app/brand.js'
import { IconArrowUpRight, IconMail, IconMapPin, IconPhone, IconWhatsApp } from './PublicIcons.jsx'
import { whatsappHref } from './contact.js'
import QuickContactForm from './QuickContactForm.jsx'

export default function ContactSection() {
  const hasExactMap = Boolean(BRAND.mapEmbedUrl)
  const mapQuery = encodeURIComponent(`${BRAND.address}, Perú`)
  const mapUrl = BRAND.mapUrl || `https://www.google.com/maps/search/?api=1&query=${mapQuery}`
  const embedUrl = BRAND.mapEmbedUrl || `https://www.google.com/maps?q=${mapQuery}&z=16&output=embed`

  return (
    <section className="pf-contact pf-contact--organized" id="contacto" aria-labelledby="pf-contacto">
      <div className="pf-container pf-contact__layout">
        <div className="pf-contact__location">
          <div className="pf-contact__copy">
            <h2 className="pf-contact__title" id="pf-contacto">Ven al almacén<br />en Ate</h2>
            <p className="pf-contact__text">
              Confirma el repuesto que necesitas y coordina tu visita con nuestro equipo.
            </p>
            <div className="pf-contact__actions">
              <a
                className="pf-btn pf-btn--primary"
                href={whatsappHref('Hola, quiero coordinar una visita al almacén.')}
                target={BRAND.phone ? '_blank' : undefined}
                rel={BRAND.phone ? 'noopener noreferrer' : undefined}
              >
                <IconWhatsApp /> Coordinar visita
              </a>
              {mapUrl ? (
                <a className="pf-contact__map-link" href={mapUrl} target="_blank" rel="noopener noreferrer">
                  Cómo llegar <IconArrowUpRight />
                </a>
              ) : null}
            </div>
            <div className="pf-contact__facts">
              <p className="pf-contact__fact"><IconMapPin /> {BRAND.address}</p>
              {BRAND.phone ? <p className="pf-contact__fact"><IconPhone /> <a href={`tel:+${BRAND.phone}`}>{BRAND.phone.replace(/^(51)(\d{3})(\d{3})(\d{3})$/, '+$1 $2 $3 $4')}</a></p> : null}
              {BRAND.email ? <p className="pf-contact__fact"><IconMail /> <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></p> : null}
            </div>
          </div>

          <div className="pf-map">
            <iframe
              className="pf-map__frame"
              title={hasExactMap ? 'Ubicación de BRAKSY Repuestos en Ate, Lima' : `Mapa de ${BRAND.address}`}
              src={embedUrl}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="pf-map__card">
              <b>BRAKSY Repuestos · Ate, Lima</b>
              <span>{BRAND.address}. Coordina tu visita con el equipo.</span>
              <a className="pf-map__link" href={mapUrl} target="_blank" rel="noopener noreferrer">
                Abrir en Google Maps <IconArrowUpRight />
              </a>
            </div>
          </div>
        </div>
      <QuickContactForm />
      </div>
    </section>
  )
}
