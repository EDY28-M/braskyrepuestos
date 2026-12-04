import { IconChevronDown } from './PublicIcons.jsx'

const FAQS = [
  {
    q: '¿Qué tipo de repuestos puedo encontrar?',
    a: 'Trabajamos repuestos para transporte liviano y pesado de líneas coreanas, japonesas y chinas: motor, frenos, suspensión, transmisión y sistema eléctrico. El catálogo muestra las piezas activas con imagen; si no ves la tuya, la buscamos por código.'
  },
  {
    q: '¿Cómo sé si la pieza es compatible con mi vehículo?',
    a: 'Envíanos la marca, el modelo, el año y el código de la pieza. Cruzamos esa información con la aplicación del repuesto antes de cotizar. Si no tienes el código, mándanos una foto de la pieza o de la ficha técnica.'
  },
  {
    q: '¿Hacen envíos a provincias?',
    a: 'Sí. Despachamos todos los días desde Ate, Lima, por la agencia que prefieras. Coordinamos por WhatsApp, compartimos el código de seguimiento y acompañamos el pedido hasta su destino.'
  },
  {
    q: '¿Los productos tienen stock disponible?',
    a: 'El catálogo muestra las piezas activas de nuestro almacén. La disponibilidad final se confirma por WhatsApp al momento de cotizar, porque el stock se mueve durante el día.'
  },
  {
    q: '¿Qué formas de pago aceptan?',
    a: 'Aceptamos Yape, Plin y transferencia bancaria. Para flotas o compras por volumen coordinamos una cotización y las condiciones de pago con el equipo.'
  },
  {
    q: '¿Qué garantía tienen los repuestos?',
    a: 'La garantía depende del fabricante y de la aplicación de la pieza. Entregamos comprobante y te indicamos las condiciones antes de cerrar la compra. Si hay un problema de defecto de fábrica, revisamos el caso con el proveedor.'
  }
]

export default function FaqAccordion({ items = FAQS, title = 'Preguntas frecuentes de repuestos' }) {
  return (
    <section className="pf-faq" id="faq" aria-labelledby="pf-faq-title">
      <div className="pf-container">
        <div className="pf-faq__head">
          <h2 className="pf-faq__title" id="pf-faq-title">{title}</h2>
        </div>
        <div className="pf-faq__list">
          {items.map((item) => (
            <details className="pf-faq__item" key={item.q}>
              <summary className="pf-faq__summary">
                {item.q}
                <IconChevronDown />
              </summary>
              <div className="pf-faq__answer">
                <p>{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
