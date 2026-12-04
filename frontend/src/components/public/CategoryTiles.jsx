import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { usePublicCategories } from '../../hooks/usePublicCategories'
import { getCatalogUrl } from '../../utils/slugUtils'
import SectionHeading from './SectionHeading.jsx'
import { IconArrowRight } from './PublicIcons.jsx'
import { resolveMediaUrl } from '../../utils/mediaUrl'

function categoryImage(name) {
  const text = name.toLowerCase()
  if (['embrague', 'caja', 'diferencial', 'transmis'].some(part => text.includes(part))) return '/images/editorial/hero-transmission.webp'
  if (text.includes('eléc') || text.includes('elec')) return '/images/catalog-reference/alternator.webp'
  if (text.includes('susp')) return '/images/catalog-reference/shock-absorber.webp'
  return '/images/catalog-reference/head-gasket.webp'
}

function nameOf(category) {
  return category?.Name || category?.name || category?.Nombre || category?.nombre || ''
}

export default function CategoryTiles() {
  const { categories = [] } = usePublicCategories()
  const visibleCategories = useMemo(() => categories
    .map(category => ({ id: category.id ?? category.Id, name: nameOf(category), imageUrl: category.imageUrl ?? category.ImageUrl }))
    .filter(category => category.name)
    .slice(0, 3), [categories])

  if (visibleCategories.length === 0) return null

  return (
    <section className="pf-cats" id="categorias" aria-labelledby="pf-categorias">
      <div className="pf-container">
        <SectionHeading
          id="pf-categorias"
          eyebrow="Dale un vistazo a nuestras"
          title="Súper categorías"
        />
        <div className="pf-cats__grid">
          {visibleCategories.map(({ id, name, imageUrl }) => (
            <Link
              className="pf-cat"
              data-reveal
              key={id ?? name}
              to={getCatalogUrl({ categoryName: name })}
            >
              <img key={imageUrl || name} className="pf-cat__image" src={imageUrl ? resolveMediaUrl(imageUrl) : categoryImage(name)} alt="" loading="lazy" decoding="async" onError={event => { if (imageUrl && !event.currentTarget.dataset.fallback) { event.currentTarget.dataset.fallback = 'true'; event.currentTarget.src = categoryImage(name) } }} />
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
