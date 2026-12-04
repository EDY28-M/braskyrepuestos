import SectionHeading from './SectionHeading.jsx'
import { IconGear, IconSeal, IconShield, IconTruck } from './PublicIcons.jsx'

const TIMELINE = [
  ['2008', 'Nace en Ate', 'Inicio de operaciones con una visión técnica: identificar la pieza antes de despachar.'],
  ['2015', 'Centro logístico', 'Ampliamos el almacén frente a Puruchuco y ordenamos el despacho a provincias.'],
  ['2024', 'Catálogo digital', 'La operación se conecta al catálogo en línea para confirmar pieza y disponibilidad.']
]

const VALUES = [
  ['Calidad', 'Selección y control de cada pieza.', IconGear],
  ['Movimiento', 'Despacho diario, sin frenar tu taller.', IconTruck],
  ['Confianza', 'Te decimos lo que hay.', IconShield],
  ['Contigo', 'Acompañamiento antes y después.', IconSeal]
]

const PHOTOS = [
  ['/images/company-parts.jpg', 'Piezas identificadas y listas para despacho', 'Piezas verificadas por código'],
  ['/images/company-shelves.jpg', 'Cajas de repuestos en el almacén de Ate', 'Almacén en Ate, Lima'],
  ['/images/company-warehouse.jpg', 'Componentes de transmisión en el almacén', 'Tren de fuerza y transmisión']
]

export default function CompanySection() {
  return (
    <section className="pf-company" id="empresa" aria-labelledby="pf-empresa">
      <div className="pf-container">
        <SectionHeading
          id="pf-empresa"
          eyebrow="La empresa"
          title="Un almacén que conoce tu repuesto"
          description="Desde 2008 importamos y comercializamos repuestos para vehículos de trabajo y uso particular. Un almacén central en Ate y despacho diario a todo el Perú."
        />
      </div>

      <div className="pf-gallery" aria-label="Nuestro almacén y equipo">
        {PHOTOS.map(([src, alt, caption], index) => (
          <figure className="pf-gallery__item" key={src}>
            <div className="pf-gallery__media">
              <img src={src} alt={alt} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
            </div>
            <figcaption className="pf-gallery__caption">{caption}</figcaption>
          </figure>
        ))}
      </div>

      <div className="pf-container">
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
