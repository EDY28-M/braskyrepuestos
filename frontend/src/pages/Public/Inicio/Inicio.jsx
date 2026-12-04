import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PublicShell from '../../../components/public/PublicShell.jsx'
import HeroSlider from '../../../components/public/HeroSlider.jsx'
import BrandStrip from '../../../components/public/BrandStrip.jsx'
import SectionHeading from '../../../components/public/SectionHeading.jsx'
import ProductCarousel from '../../../components/public/ProductCarousel.jsx'
import CategoryTiles from '../../../components/public/CategoryTiles.jsx'
import CompanySection from '../../../components/public/CompanySection.jsx'
import ShippingSection from '../../../components/public/ShippingSection.jsx'
import SeoColumns from '../../../components/public/SeoColumns.jsx'
import { HOME_SEO } from '../../../components/public/seoContent.js'
import ContactSection from '../../../components/public/ContactSection.jsx'
import FeatureIcons from '../../../components/public/FeatureIcons.jsx'
import { usePublicCategories } from '../../../hooks/usePublicCategories'
import { usePublicFeaturedProducts } from '../../../hooks/usePublicFeaturedProducts'
import { usePublicBrands } from '../../../hooks/usePublicBrands'
import { usePublicProducts } from '../../../hooks/usePublicProducts'
import { useDocumentMeta } from '../../../hooks/useDocumentMeta'
import useScrollReveal from '../../../hooks/useScrollReveal'
import { homeSeo } from '../../../lib/publicSeo.js'
import '../../../styles/home-contact.css'

function categoryName(category) {
  return category?.Name || category?.name || category?.Nombre || category?.nombre || ''
}

function categoryId(category) {
  return Number(category?.Id ?? category?.id ?? 0)
}

function brandName(brand) {
  return brand?.Nombre || brand?.nombre || brand?.Name || brand?.name || ''
}

function brandId(brand) {
  return Number(brand?.Id ?? brand?.id ?? 0)
}

function CategoryProducts({ id, label }) {
  const { products, isLoading } = usePublicProducts({ categoryId: id, pageSize: 8 })
  if (!isLoading && products.length === 0) {
    return <div className="pf-category-empty"><p>Aún no hay repuestos publicados en {label}.</p><Link to="/repuestos">Ver todo el catálogo</Link></div>
  }
  return <ProductCarousel products={products.slice(0, 4)} isLoading={isLoading} label={label} />
}

function FeaturedSection() {
  const { categories = [] } = usePublicCategories()
  const [active, setActive] = useState(0)
  const tabs = useMemo(
    () => categories
      .map((category) => ({ id: categoryId(category), name: categoryName(category) }))
      .filter((item) => item.id > 0 && item.name)
      .slice(0, 3),
    [categories]
  )
  const current = tabs[active] || tabs[0]

  return (
    <section className="pf-section" aria-labelledby="pf-destacados">
      <div className="pf-container">
        <SectionHeading
          id="pf-destacados"
          title="Encuentra tu repuesto"
        />
        {tabs.length > 1 ? (
          <div className="pf-tabs">
            <div className="pf-tabs__list" role="tablist" aria-label="Categorías de repuestos">
              {tabs.map((tab, index) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  className={`pf-tabs__item${index === active ? ' is-active' : ''}`}
                  onClick={() => setActive(index)}
                >
                  {tab.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {current ? (
          <CategoryProducts id={current.id} label={current.name} />
        ) : (
          <ProductCarousel label="Repuestos" />
        )}
      </div>
    </section>
  )
}

function MostSearchedSection() {
  const { products, isLoading } = usePublicFeaturedProducts({ page: 1, pageSize: 20 })
  if (!isLoading && products.length === 0) return null

  return (
    <section className="pf-section" aria-labelledby="pf-buscados">
      <div className="pf-container">
        <SectionHeading
          id="pf-buscados"
          eyebrow="Salidas frecuentes del almacén"
          title="Lo más buscado"
        />
        <ProductCarousel products={products} isLoading={isLoading} label="Lo más buscado" />
      </div>
    </section>
  )
}

function BrandProducts({ id, label }) {
  const { products, isLoading } = usePublicProducts({ brandIds: String(id), pageSize: 8 })
  return <ProductCarousel products={products.slice(0, 4)} isLoading={isLoading} label={label} />
}

function BrandSection() {
  const { brands = [] } = usePublicBrands()
  const [active, setActive] = useState(0)
  const tabs = useMemo(
    () => brands
      .map((brand) => ({ id: brandId(brand), name: brandName(brand) }))
      .filter((item) => item.id > 0 && item.name)
      .slice(0, 4),
    [brands]
  )
  const current = tabs[active] || tabs[0]
  if (!current) return null

  return (
    <section className="pf-section" aria-labelledby="pf-marcas">
      <div className="pf-container">
        <SectionHeading
          id="pf-marcas"
          title="Repuestos por marca"
        />
        {tabs.length > 1 ? (
          <div className="pf-tabs">
            <div className="pf-tabs__list" role="tablist" aria-label="Marcas de repuestos">
              {tabs.map((tab, index) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  className={`pf-tabs__item${index === active ? ' is-active' : ''}`}
                  onClick={() => setActive(index)}
                >
                  {tab.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <BrandProducts id={current.id} label={current.name} />
      </div>
    </section>
  )
}

export default function Inicio() {
  useScrollReveal()
  const site = import.meta.env.VITE_SITE_URL || window.location.origin
  const metadata = useMemo(() => homeSeo(site), [site])
  useDocumentMeta(metadata)

  return (
    <PublicShell>
      <HeroSlider />
      <BrandStrip />
      <FeaturedSection />
      <MostSearchedSection />
      <BrandSection />
      <CategoryTiles />
      <CompanySection />
      <ShippingSection />
      <SeoColumns items={HOME_SEO} />
      <ContactSection />
      <FeatureIcons />
    </PublicShell>
  )
}
