import SectionHeading from './SectionHeading.jsx'
import { IconGear, IconSeal, IconShield, IconTruck } from './PublicIcons.jsx'
import { usePublicSiteSettings } from '../../hooks/usePublicSiteSettings'
import { resolveMediaUrl } from '../../utils/mediaUrl'

const TIMELINE = [
  ['Encuentra', 'La pieza que buscas', 'Explora las categorías del catálogo y ten a mano el código del repuesto, o escríbenos por WhatsApp.'],
  ['Confirma', 'La aplicación correcta', 'Comparte la marca y el modelo de tu vehículo con el equipo.'],
  ['Coordina', 'El recojo o envío', 'Consulta disponibilidad y organiza la entrega de tu pedido.']
]

const VALUES = [
  ['Calidad', 'Selección y control de cada pieza.', IconGear],
  ['Movimiento', 'Coordina el envío a tu taller.', IconTruck],
  ['Confianza', 'Te decimos lo que hay.', IconShield],
  ['Contigo', 'Acompañamiento antes y después.', IconSeal]
]

function CompanyPhoto({ photo, primary = false }) {
  return <figure className={`pf-gallery__item${primary ? ' pf-company__portrait' : ''}`}>
    <div className="pf-gallery__media">
      <img src={resolveMediaUrl(photo.imageUrl)} alt={photo.alt} loading={primary ? 'eager' : 'lazy'} decoding="async" />
    </div>
    <figcaption className="pf-gallery__caption">{photo.caption}</figcaption>
  </figure>
}

export default function CompanySection() {
  const { pageContent } = usePublicSiteSettings()
  const photos = pageContent.companyPhotos
  const [cover, ...galleryPhotos] = photos
  return (
    <section className="pf-company pf-company--editorial" id="empresa" aria-labelledby="pf-empresa">
      <div className="pf-container">
        <SectionHeading
          id="pf-empresa"
          eyebrow="La empresa"
          title="Un almacén que conoce tu repuesto"
          description="Repuestos para vehículos de trabajo y uso particular. Consulta con el equipo de BRAKSY la aplicación de tu pieza y coordina el recojo o envío desde Ate, Lima."
        />
      </div>

      <div className="pf-container pf-company__layout">
        <div className={`pf-company__feature${cover ? '' : ' pf-company__feature--text-only'}`}>
          <div className="pf-company__story">
            <h3>Somos BRAKSY Repuestos.<br />Tu vehículo sigue adelante.</h3>
            <div>
              <p>Nos dedicamos a la importación y venta de repuestos automotrices para vehículos de uso particular, transporte liviano y camiones de carga pesada. Atendemos líneas coreanas, japonesas y, especialmente, marcas de camiones y buses chinos (como Foton, JAC, Yutong, JMC, Hyundai, Mitsubishi, Toyota, Hino e Isuzu).</p>
              <p>Contamos con un amplio catálogo en componentes de caja de cambios, kits de embrague, diferencial de corona, repuestos de motor, bombas de agua, soportes de cardán, servos de dirección, pines y bocinas. Ofrecemos atención al por mayor y menor con envíos rápidos a todo el Perú y recojo en nuestro almacén en Ate, Lima (Av. Nicolás Ayllón 4331).</p>
              <a href="#contacto" className="pf-company__contact-link">Conversemos sobre tu repuesto <span aria-hidden="true">→</span></a>
            </div>
          </div>
          {cover && <CompanyPhoto photo={cover} primary />}
        </div>

        {galleryPhotos.length > 0 && <div className="pf-gallery" aria-label="Líneas de repuestos y despacho, imágenes referenciales">
          {galleryPhotos.map(photo => <CompanyPhoto key={photo.id} photo={photo} />)}
        </div>}
      </div>

      <div className="pf-container pf-company__details">
        {photos.length > 0 && <p className="pf-gallery__reference">Imágenes referenciales de nuestras líneas de repuestos.</p>}
        <div className="pf-company__foot">
          <div className="pf-timeline">
            {TIMELINE.map(([year, title, text]) => (
              <div className="pf-timeline__item" key={year}>
                <span className="pf-timeline__year">{year}</span>
                <b>{title}</b>
                <p>{text}</p>
              </div>
            ))}
          </div>

          <div className="pf-values">
            {VALUES.map(([title, text, Icon]) => (
              <div className="pf-value" key={title}>
                <span className="pf-value__icon"><Icon /></span>
                <div>
                  <b>{title}</b>
                  <span>{text}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
