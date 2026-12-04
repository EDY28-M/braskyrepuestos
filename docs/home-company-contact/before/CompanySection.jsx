import SectionHeading from './SectionHeading.jsx'
import { IconGear, IconSeal, IconShield, IconTruck } from './PublicIcons.jsx'
import { usePublicSiteSettings } from '../../hooks/usePublicSiteSettings'
import { resolveMediaUrl } from '../../utils/mediaUrl'

const TIMELINE = [
  ['Encuentra', 'La pieza que buscas', 'Explora las categorías del catálogo y ten a mano el código del repuesto.'],
  ['Confirma', 'La aplicación correcta', 'Comparte la marca y el modelo de tu vehículo con el equipo.'],
  ['Coordina', 'El recojo o envío', 'Consulta disponibilidad y organiza la entrega de tu pedido.']
]

const VALUES = [
  ['Calidad', 'Selección y control de cada pieza.', IconGear],
  ['Movimiento', 'Coordina el envío a tu taller.', IconTruck],
  ['Confianza', 'Te decimos lo que hay.', IconShield],
  ['Contigo', 'Acompañamiento antes y después.', IconSeal]
]

export default function CompanySection() {
  const { pageContent } = usePublicSiteSettings()
  const photos = pageContent.companyPhotos
  return (
    <section className="pf-company" id="empresa" aria-labelledby="pf-empresa">
      <div className="pf-container">
        <SectionHeading
          id="pf-empresa"
          eyebrow="La empresa"
          title="Un almacén que conoce tu repuesto"
          description="Repuestos para vehículos de trabajo y uso particular. Consulta con el equipo de BRAKSY la aplicación de tu pieza y coordina el recojo o envío desde Ate, Lima."
        />
      </div>

      {photos.length > 0 && <div className="pf-gallery" aria-label="Líneas de repuestos y despacho, imágenes referenciales">
        {photos.map(({ id, imageUrl, alt, caption }, index) => (
          <figure className="pf-gallery__item" key={id}>
            <div className="pf-gallery__media">
              <img src={resolveMediaUrl(imageUrl)} alt={alt} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
            </div>
            <figcaption className="pf-gallery__caption">{caption}</figcaption>
          </figure>
        ))}
      </div>}

      <div className="pf-container">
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
