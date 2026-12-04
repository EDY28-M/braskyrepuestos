import { IconArrowRight } from './PublicIcons.jsx'
import { HOME_SEO } from './seoContent.js'

export default function SeoColumns({ items = HOME_SEO, variant = 'home', showLink = false }) {
  if (variant === 'catalog') {
    return (
      <section className="pf-seo pf-seo--catalog" aria-label="Información del catálogo">
        <div className="pf-container pf-seo__grid">
          {items.map((item) => (
            <div className="pf-seo__col" key={item.title}>
              <h2>{item.title}</h2>
              {item.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {showLink ? <a className="pf-link-arrow" href="/#contacto">Consultar <IconArrowRight /></a> : null}
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section className="pf-seo" aria-label="Información sobre BRAKSY Repuestos">
      <div className="pf-container pf-seo__stack">
        {items.map((item) => (
          <div className="pf-seo__block" key={item.title}>
            <h2>{item.title}</h2>
            {item.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        ))}
      </div>
    </section>
  )
}
