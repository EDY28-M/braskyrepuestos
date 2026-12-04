import { IconChat, IconShield, IconTruck, IconWarehouse } from './PublicIcons.jsx'

const FEATURES = [
  ['Recojo en Ate', 'Coordina y recoge tu pedido en el almacén de Ate, Lima.', IconWarehouse],
  ['Atención por WhatsApp', 'Te ayudamos a identificar la pieza correcta antes de cotizar.', IconChat],
  ['Garantía de pieza', 'Respaldo según el fabricante y el comprobante de compra.', IconShield],
  ['Envíos a provincia', 'Despacho diario por la agencia de transporte que elijas.', IconTruck]
]

export default function FeatureIcons() {
  return (
    <section className="pf-features" aria-label="Servicios BRAKSY">
      <div className="pf-container pf-features__grid">
        {FEATURES.map(([title, text, Icon]) => (
          <div className="pf-feature" key={title}>
            <span className="pf-feature__icon"><Icon /></span>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
