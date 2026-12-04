const BRANDS = [
  { name: 'Hyundai', src: '/brands/hyundai.svg' },
  { name: 'Toyota', src: '/brands/toyota.svg' },
  { name: 'Isuzu', src: '/brands/isuzu.svg' },
  { name: 'JAC', src: '/brands/jac.svg' },
  { name: 'Foton', src: '/brands/foton.svg' },
  { name: 'JMC', src: '/brands/jmc.svg' },
  { name: 'Hino', src: '/brands/hino.svg' },
  { name: 'Nissan', src: '/brands/nissan.svg' }
]

export default function BrandStrip() {
  return (
    <section className="pf-brands" aria-label="Marcas que atendemos">
      <div className="pf-container">
        <div className="pf-brands__head">
          <span className="pf-brands__eyebrow">Nuestras</span>
          <span className="pf-brands__title">Marcas originales</span>
        </div>
        <div className="pf-brands__track">
          {BRANDS.map((brand, index) => (
            <div className={`pf-brands__item pf-brands__item--${brand.name.toLowerCase()}`} key={brand.name} title={brand.name}>
              <img
                src={brand.src}
                alt={brand.name}
                decoding="async"
                data-reveal="brand"
                style={{ '--pf-reveal-delay': `${index * 75}ms` }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
