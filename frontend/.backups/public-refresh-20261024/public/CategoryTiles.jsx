import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { usePublicCategories } from '../../hooks/usePublicCategories'
import { getCatalogUrl } from '../../utils/slugUtils'
import SectionHeading from './SectionHeading.jsx'
import { IconArrowRight } from './PublicIcons.jsx'

const FALLBACK = ['Motor', 'Sistema de frenos', 'Suspensión']
const CUTOUTS = ['/images/cut/piston.webp', '/images/cut/hardware.webp', '/images/cut/tools.webp']
const TONES = ['', 'pf-cat--red', 'pf-cat--bright']

function nameOf(category) {
  return category?.Name || category?.name || category?.Nombre || category?.nombre || ''
}

export default function CategoryTiles() {
  const { categories = [] } = usePublicCategories()
  const names = useMemo(() => {
    const fromApi = categories.map(nameOf).filter(Boolean).slice(0, 3)
    return fromApi.length === 3 ? fromApi : FALLBACK
  }, [categories])

  return (
    <section className="pf-cats" id="categorias" aria-labelledby="pf-categorias">
      <div className="pf-container">
        <SectionHeading
          id="pf-categorias"
          eyebrow="Dale un vistazo a nuestras"
          title="Súper categorías"
        />
        <div className="pf-cats__grid">
          {names.map((name, index) => (
            <Link
              className={`pf-cat ${TONES[index] || ''}`.trim()}
              key={name}
              to={getCatalogUrl({ categoryName: name })}
            >
              <img className="pf-cat__image" src={CUTOUTS[index]} alt="" loading="lazy" decoding="async" />
              <span className="pf-cat__body">
                <span className="pf-cat__title">{name}</span>
                <span className="pf-cat__go">Ver línea <IconArrowRight /></span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
