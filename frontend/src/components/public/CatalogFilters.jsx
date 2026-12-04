import { IconArrowRight, IconChevronDown } from './PublicIcons.jsx'
import { whatsappHref } from './contact.js'

function normalizeCategory(category) {
  return {
    id: Number(category?.Id ?? category?.id ?? 0),
    name: category?.Name || category?.name || category?.Nombre || category?.nombre || '',
    count: Number(category?.productCount ?? category?.CountActive ?? category?.count ?? 0)
  }
}

function normalizeBrand(brand) {
  return {
    id: Number(brand?.Id ?? brand?.id ?? 0),
    name: brand?.Nombre || brand?.nombre || brand?.Name || brand?.name || ''
  }
}

export default function CatalogFilters({
  categories = [],
  brands = [],
  selectedCategory,
  selectedBrands = [],
  onCategoryChange,
  onBrandToggle,
  onClear,
  isLoadingCategories = false,
  isLoadingBrands = false,
  idPrefix = 'catalog'
}) {
  const categoryList = categories.map(normalizeCategory).filter((category) => category.id > 0 && category.name)
  const brandList = brands.map(normalizeBrand).filter((brand) => brand.id > 0 && brand.name)
  const selectedCategoryId = Number(selectedCategory) || null
  const selectedBrandIds = new Set(selectedBrands.map((id) => Number(id)))
  const hasFilters = Boolean(selectedCategoryId) || selectedBrands.length > 0

  return (
    <div className="pf-filters">
      <div className="pf-filters__head">
        <h2>Filtros</h2>
        {hasFilters ? (
          <button type="button" className="pf-filters__clear" onClick={onClear}>Limpiar</button>
        ) : null}
      </div>

      <details className="pf-filter" open>
        <summary className="pf-filter__toggle">
          Categoría <IconChevronDown />
        </summary>
        <div className="pf-filter__body">
          <label className="pf-check">
            <input
              type="radio"
              name={`${idPrefix}-category`}
              checked={!selectedCategoryId}
              onChange={() => onCategoryChange(null)}
            />
            <span className="pf-check__label">Todas las categorías</span>
          </label>
          {isLoadingCategories ? (
            <span className="pf-filter__help">Cargando categorías…</span>
          ) : categoryList.map((category) => (
            <label className="pf-check" key={category.id}>
              <input
                type="radio"
                name={`${idPrefix}-category`}
                checked={selectedCategoryId === category.id}
                onChange={() => onCategoryChange(category.id)}
              />
              <span className="pf-check__label">{category.name}</span>
              {category.count > 0 ? <span className="pf-check__count">({category.count})</span> : null}
            </label>
          ))}
        </div>
      </details>

      <details className="pf-filter" open>
        <summary className="pf-filter__toggle">
          Marca <IconChevronDown />
        </summary>
        <div className="pf-filter__body">
          {isLoadingBrands ? (
            <span className="pf-filter__help">Cargando marcas…</span>
          ) : brandList.map((brand) => (
            <label className="pf-check" key={brand.id}>
              <input
                type="checkbox"
                checked={selectedBrandIds.has(brand.id)}
                onChange={() => onBrandToggle(brand.id)}
              />
              <span className="pf-check__label">{brand.name}</span>
            </label>
          ))}
        </div>
      </details>

      <div className="pf-filter__help">
        <b>¿No encuentras tu pieza?</b>
        <p>Envíanos el código o una foto y la buscamos en el almacén.</p>
        <a href={whatsappHref('Hola, no encuentro una pieza en el catálogo. ¿Me ayudan?')} target="_blank" rel="noopener noreferrer">
          Consultar por WhatsApp <IconArrowRight />
        </a>
      </div>
    </div>
  )
}
