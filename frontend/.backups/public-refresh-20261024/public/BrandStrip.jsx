const BRANDS = [
  { name: 'Hyundai', src: '/svg_japneses_coreanos/hyunday.svg' },
  { name: 'Toyota', src: '/svg_japneses_coreanos/toyoya.svg' },
  { name: 'Isuzu', src: '/svg_japneses_coreanos/isuzu.svg' },
  { name: 'JAC', src: '/svg logos/Logo_jac.svg' },
  { name: 'Foton', src: '/svg logos/FOTON.svg' },
  { name: 'JMC', src: '/svg logos/JMC.svg' },
  { name: 'Hino', src: '/svg_japneses_coreanos/Hino-logo.svg' },
  { name: 'Nissan', src: '/svg_japneses_coreanos/nissan.svg' }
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
            <div className="pf-brands__item" key={brand.name} title={brand.name}>
              <img src={brand.src} alt={brand.name} loading="lazy" decoding="async" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
