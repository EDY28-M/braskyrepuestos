const BRANDS = [
  { name: 'Hyundai', src: '/brands/hyundai.svg' },
  { name: 'Toyota', src: '/brands/toyota.svg' },
  { name: 'Mitsubishi', src: '/brands/mitsubishi.svg' },
  { name: 'JAC', src: '/brands/jac.svg' },
  { name: 'Foton', src: '/brands/foton.svg' },
  { name: 'Yutong', src: '/brands/yutong.png' },
  { name: 'JMC', src: '/brands/jmc.svg' },
  { name: 'Hino', src: '/brands/hino.svg' },
  { name: 'Isuzu', src: '/brands/isuzu.svg' }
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
          {BRANDS.map((brand) => (
            <div className={`pf-brands__item pf-brands__item--${brand.name.toLowerCase()}`} key={brand.name} title={brand.name}
              data-reveal="brand">
              <img
                src={brand.src}
                alt={brand.name}
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
