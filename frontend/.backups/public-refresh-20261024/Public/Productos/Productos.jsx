import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import PublicShell from '../../../components/public/PublicShell.jsx'
import ProductCard from '../../../components/public/ProductCard.jsx'
import CatalogFilters from '../../../components/public/CatalogFilters.jsx'
import FaqAccordion from '../../../components/public/FaqAccordion.jsx'
import FeatureIcons from '../../../components/public/FeatureIcons.jsx'
import SeoColumns from '../../../components/public/SeoColumns.jsx'
import { CATALOG_SEO } from '../../../components/public/seoContent.js'
import { useProductFilters } from '../../../hooks/useProductFilters'
import { useDocumentMeta } from '../../../hooks/useDocumentMeta'
import { getCatalogUrl } from '../../../utils/slugUtils'
import {
  IconChevronLeft,
  IconChevronRight,
  IconClose,
  IconFilter,
  IconPart,
  IconSort,
  IconWhatsApp
} from '../../../components/public/PublicIcons.jsx'
import { whatsappHref } from '../../../components/public/contact.js'

function normalizeCategoryCount(category) {
  return Number(category?.CountActive ?? category?.count ?? 0)
}

function brandNameById(brands, id) {
  const found = brands.find((brand) => Number(brand?.Id ?? brand?.id) === Number(id))
  return found?.Nombre || found?.nombre || found?.Name || found?.name || ''
}

function SkeletonGrid() {
  return (
    <div className="pf-catalog__grid" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <div className="pf-skeleton" key={index}>
          <div className="pf-skeleton__img" />
          <div className="pf-skeleton__line" />
          <div className="pf-skeleton__line short" />
        </div>
      ))}
    </div>
  )
}

function Pagination({ currentPage, totalPages, onChange }) {
  if (totalPages <= 1) return null
  const pages = []
  const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4))
  const end = Math.min(totalPages, Math.max(currentPage + 2, 5))
  for (let page = start; page <= end; page += 1) pages.push(page)
  return (
    <nav className="pf-pagination" aria-label="Paginación del catálogo">
      <button
        type="button"
        className="pf-pagination__btn"
        onClick={() => onChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Página anterior"
      >
        <IconChevronLeft />
      </button>
      {start > 1 ? (
        <>
          <button type="button" className="pf-pagination__btn" onClick={() => onChange(1)}>1</button>
          {start > 2 ? <span className="pf-pagination__gap">…</span> : null}
        </>
      ) : null}
      {pages.map((page) => (
        <button
          type="button"
          key={page}
          className={`pf-pagination__btn${page === currentPage ? ' is-active' : ''}`}
          onClick={() => onChange(page)}
          aria-current={page === currentPage ? 'page' : undefined}
        >
          {page}
        </button>
      ))}
      {end < totalPages ? (
        <>
          {end < totalPages - 1 ? <span className="pf-pagination__gap">…</span> : null}
          <button type="button" className="pf-pagination__btn" onClick={() => onChange(totalPages)}>{totalPages}</button>
        </>
      ) : null}
      <button
        type="button"
        className="pf-pagination__btn"
        onClick={() => onChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Página siguiente"
      >
        <IconChevronRight />
      </button>
    </nav>
  )
}

export default function Productos() {
  const {
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    selectedCategory,
    selectedBrands,
    selectedCategoryName,
    selectedBrandName,
    categories,
    brands,
    isLoadingCategories,
    isLoadingBrands,
    products,
    total,
    totalPages,
    pageSize,
    isLoading,
    isError,
    error,
    refetch,
    handleCategoryChange,
    handleBrandToggle,
    handleClearFilters,
    unresolvedSlug
  } = useProductFilters()

  const [filtersOpen, setFiltersOpen] = useState(false)
  const [sort, setSort] = useState('relevance')
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (!filtersOpen) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => { if (event.key === 'Escape') setFiltersOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [filtersOpen])

  const sortedProducts = useMemo(() => {
    if (sort === 'relevance') return products
    return [...products].sort((a, b) => String(a.codigo || '').localeCompare(String(b.codigo || ''), 'es', { numeric: true }))
  }, [products, sort])

  const categoryLabel = selectedCategoryName || ''
  const heading = unresolvedSlug
    ? 'LISTADO NO ENCONTRADO'
    : categoryLabel
      ? `REPUESTOS ${categoryLabel.toUpperCase()}`
      : selectedBrandName
        ? `${selectedBrandName.toUpperCase()} · REPUESTOS`
        : 'CATÁLOGO DE REPUESTOS'

  const introTitle = searchQuery
    ? `Resultados para “${searchQuery}”`
    : categoryLabel
      ? `Repuestos de ${categoryLabel}`
      : selectedBrandName
        ? `Repuestos ${selectedBrandName}`
        : 'Repuestos para transporte liviano y pesado'

  const canonicalPath = getCatalogUrl({ categoryName: categoryLabel, brandName: selectedBrandName })
  const site = import.meta.env.VITE_SITE_URL || window.location.origin

  useDocumentMeta({
    title: `${categoryLabel || selectedBrandName || 'Catálogo'} | BRAKSY Repuestos`,
    description: `Catálogo de repuestos ${categoryLabel || selectedBrandName || 'coreanos, japoneses y chinos'} para transporte liviano y pesado. Ate, Lima y envíos a todo el Perú.`,
    canonicalPath,
    robots: searchQuery ? 'noindex,follow' : undefined,
    ogImage: `${site}/images/hero-gears.jpg`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Catálogo de repuestos BRAKSY${categoryLabel ? ` · ${categoryLabel}` : ''}`,
      url: `${site}${canonicalPath}`,
      isPartOf: { '@type': 'WebSite', name: 'BRAKSY Repuestos', url: site },
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: site },
          { '@type': 'ListItem', position: 2, name: 'Catálogo', item: `${site}/repuestos` }
        ]
      }
    }
  })

  const activeBrands = selectedBrands.map((id) => ({ id, name: brandNameById(brands, id) })).filter((brand) => brand.name)
  const hasFilters = Boolean(selectedCategoryName) || selectedBrands.length > 0

  const clearSearch = () => {
    setSearchQuery('')
    const next = new URLSearchParams(searchParams)
    next.delete('q')
    const query = next.toString()
    navigate(`${location.pathname}${query ? `?${query}` : ''}`, { replace: true })
  }

  const changePage = (page) => {
    if (page < 1 || page > totalPages) return
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleSort = () => setSort((value) => (value === 'relevance' ? 'code' : 'relevance'))
  const filters = (
    <CatalogFilters
      categories={categories.map((category) => ({ ...category, count: normalizeCategoryCount(category) }))}
      brands={brands}
      selectedCategory={selectedCategory}
      selectedBrands={selectedBrands}
      onCategoryChange={handleCategoryChange}
      onBrandToggle={handleBrandToggle}
      onClear={handleClearFilters}
      isLoadingCategories={isLoadingCategories}
      isLoadingBrands={isLoadingBrands}
      idPrefix={filtersOpen ? 'drawer' : 'catalog'}
    />
  )

  return (
    <PublicShell>
      <section className="pf-collection-banner">
        <img className="pf-collection-banner__image" src="/images/hero-gears.jpg" alt="" />
        <div className="pf-container pf-collection-banner__inner">
          <nav className="pf-breadcrumb" aria-label="Migas de pan">
            <Link to="/">Inicio</Link>
            <IconChevronRight />
            <Link to="/repuestos">Catálogo</Link>
            {categoryLabel ? <><IconChevronRight /><span>{categoryLabel}</span></> : null}
          </nav>
          <h1 className="pf-collection-banner__title">{heading}</h1>
          <p className="pf-collection-banner__meta">
            {unresolvedSlug ? 'Revisa el enlace o vuelve al catálogo completo.' : 'Coreanos · Japoneses · Chinos · Ate, Lima'}
          </p>
        </div>
      </section>

      <section className="pf-collection-intro">
        <div className="pf-container">
          <h2 className="pf-collection-intro__title">{introTitle}</h2>
          <p className="pf-collection-intro__text">
            Consulta la disponibilidad de cada pieza y cotiza por WhatsApp. Trabajamos con líneas
            coreanas, japonesas y chinas para transporte liviano y pesado. Si no encuentras tu repuesto,
            envíanos el código, la marca y el modelo: lo buscamos en el almacén.
          </p>
        </div>
      </section>

      <div className="pf-catalog">
        <div className="pf-container pf-catalog__inner">
          <aside className="pf-catalog__sidebar" aria-label="Filtros del catálogo">
            {filters}
          </aside>

          <div className="pf-catalog__main">
            <div className="pf-mobile-toolbar">
              <button type="button" onClick={() => setFiltersOpen(true)}>
                <IconFilter /> Filtros
              </button>
              <button type="button" onClick={toggleSort}>
                <IconSort /> {sort === 'relevance' ? 'Ordenar' : 'Código A-Z'}
              </button>
            </div>

            <div className="pf-catalog__toolbar">
              <p className="pf-catalog__count"><b>{total}</b> producto{total === 1 ? '' : 's'}</p>
              <div className="pf-catalog__tools">
                <label className="pf-sort">
                  Ordenar por
                  <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Ordenar productos">
                    <option value="relevance">Relevancia</option>
                    <option value="code">Código (A-Z)</option>
                  </select>
                </label>
              </div>
            </div>

            {activeBrands.length || categoryLabel || searchQuery || unresolvedSlug ? (
              <div className="pf-activefilters" aria-label="Filtros activos">
                {searchQuery ? (
                  <span className="pf-chip">“{searchQuery}” <button type="button" onClick={clearSearch} aria-label="Quitar búsqueda"><IconClose /></button></span>
                ) : null}
                {categoryLabel ? (
                  <span className="pf-chip">{categoryLabel} <button type="button" onClick={() => handleCategoryChange(null)} aria-label="Quitar categoría"><IconClose /></button></span>
                ) : null}
                {activeBrands.map((brand) => (
                  <span className="pf-chip" key={brand.id}>{brand.name} <button type="button" onClick={() => handleBrandToggle(brand.id)} aria-label={`Quitar ${brand.name}`}><IconClose /></button></span>
                ))}
              </div>
            ) : null}

            {unresolvedSlug ? (
              <div className="pf-catalog__empty">
                <IconPart />
                <h2>No encontramos ese listado</h2>
                <p>La categoría o marca que buscas no está en el catálogo. Prueba con otra búsqueda o escríbenos por WhatsApp.</p>
                <Link className="pf-btn pf-btn--blue" to="/repuestos">Ver todo el catálogo</Link>
              </div>
            ) : isLoading && products.length === 0 ? (
              <SkeletonGrid />
            ) : isError ? (
              <div className="pf-catalog__empty">
                <IconPart />
                <h2>No pudimos cargar el catálogo</h2>
                <p>{error || 'Revisa tu conexión e inténtalo de nuevo.'}</p>
                <button type="button" className="pf-btn pf-btn--blue" onClick={() => refetch()}>Reintentar</button>
              </div>
            ) : sortedProducts.length === 0 ? (
              <div className="pf-catalog__empty">
                <IconPart />
                <h2>No encontramos esa pieza</h2>
                <p>Prueba con otro código, marca o categoría. También puedes enviarnos una foto y la buscamos por ti.</p>
                <a className="pf-btn pf-btn--primary" href={whatsappHref('Hola, no encuentro una pieza en el catálogo. ¿Me ayudan?')} target="_blank" rel="noopener noreferrer">
                  <IconWhatsApp /> Buscar por WhatsApp
                </a>
                <button type="button" className="pf-btn pf-btn--light" style={{ marginTop: 8 }} onClick={handleClearFilters}>Limpiar filtros</button>
              </div>
            ) : (
              <>
                <div className="pf-catalog__grid">
                  {sortedProducts.map((product, index) => (
                    <ProductCard key={product.id || product.codigo || index} product={product} priority={index < 3} />
                  ))}
                </div>
                <Pagination currentPage={currentPage} totalPages={totalPages} onChange={changePage} />
              </>
            )}

            <p className="pf-catalog__total">
              Mostrando {products.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, total)} de {total} productos.
            </p>
          </div>
        </div>
      </div>

      <SeoColumns variant="catalog" items={CATALOG_SEO} showLink />

      <FaqAccordion />
      <FeatureIcons />

      {filtersOpen ? (
        <div className="pf-filter-drawer" role="dialog" aria-modal="true" aria-label="Filtros del catálogo" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setFiltersOpen(false)
        }}>
          <div className="pf-filter-drawer__panel">
            <div className="pf-filter-drawer__head">
              <h2>Filtros</h2>
              <div className="pf-filter-drawer__head-actions">
                {hasFilters ? <button type="button" className="pf-filters__clear" onClick={handleClearFilters}>Limpiar</button> : null}
                <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Cerrar filtros"><IconClose /></button>
              </div>
            </div>
            <div className="pf-filter-drawer__body">{filters}</div>
            <div className="pf-filter-drawer__foot">
              <button type="button" className="pf-btn pf-btn--blue" onClick={() => setFiltersOpen(false)}>Ver resultados</button>
            </div>
          </div>
        </div>
      ) : null}
    </PublicShell>
  )
}
