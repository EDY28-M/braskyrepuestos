import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import PublicShell from '../../../components/public/PublicShell.jsx'
import { publicProductsApi } from '../../../api/publicApi'
import { getAllValidImageUrls } from '../../../utils/imageUtils'
import { resolveMediaUrl } from '../../../utils/mediaUrl'
import { extractIdFromSlug, getProductUrl } from '../../../utils/slugUtils'
import { parseFichaTecnica } from '../../../utils/fichaTecnica'
import { useDocumentMeta } from '../../../hooks/useDocumentMeta'
import {
  IconArrowLeft,
  IconChevronRight,
  IconMinus,
  IconPart,
  IconPlus,
  IconShield,
  IconTruck,
  IconWarehouse,
  IconWhatsApp
} from '../../../components/public/PublicIcons.jsx'
import { whatsappHref } from '../../../components/public/contact.js'
import FeatureIcons from '../../../components/public/FeatureIcons.jsx'

function cleanTitle(product) {
  if (!product?.producto) return 'Repuesto'
  if (!product.codigo) return product.producto
  try {
    const escaped = String(product.codigo).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return product.producto.replace(new RegExp(`\\s*\\(?${escaped}\\)?`, 'gi'), '').trim() || product.producto
  } catch {
    return product.producto
  }
}

function DetailSkeleton() {
  return (
    <div className="pf-container pf-detail__grid" aria-hidden="true">
      <div className="pf-skeleton" style={{ padding: 0, border: 0 }}>
        <div className="pf-skeleton__img" style={{ aspectRatio: '1.2', borderRadius: 8 }} />
      </div>
      <div>
        <div className="pf-skeleton__line" style={{ width: '30%' }} />
        <div className="pf-skeleton__line" style={{ width: '90%', height: 28, marginTop: 18 }} />
        <div className="pf-skeleton__line" style={{ width: '65%' }} />
        <div className="pf-skeleton__line" style={{ width: '80%', marginTop: 24 }} />
        <div className="pf-skeleton__line" style={{ width: '60%' }} />
      </div>
    </div>
  )
}

export default function ProductoDetalle() {
  const { id, productoSlug, leafSlug, marcaSlug } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const targetId = id || extractIdFromSlug(productoSlug) || extractIdFromSlug(leafSlug) || extractIdFromSlug(marcaSlug)
  const [selectedImage, setSelectedImage] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [imageErrors, setImageErrors] = useState(() => new Set())

  const { data: product, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['public-product', targetId],
    queryFn: () => publicProductsApi.getById(targetId),
    enabled: Boolean(targetId),
    staleTime: 0,
    gcTime: 15 * 60 * 1000,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true
  })

  const title = useMemo(() => cleanTitle(product), [product])
  const canonicalPath = product ? getProductUrl(product) : targetId ? `/repuestos/${targetId}` : '/repuestos'
  const site = import.meta.env.VITE_SITE_URL || window.location.origin

  useEffect(() => {
    if (!product || !canonicalPath) return
    if (location.pathname !== canonicalPath) navigate(canonicalPath, { replace: true })
  }, [product, canonicalPath, location.pathname, navigate])

  const images = useMemo(
    () => (product ? getAllValidImageUrls(product).map(resolveMediaUrl) : []),
    [product]
  )
  const visibleImages = images.filter((image) => !imageErrors.has(image))
  const currentImage = selectedImage && !imageErrors.has(selectedImage) ? selectedImage : visibleImages[0] || ''
  const ficha = useMemo(() => parseFichaTecnica(product?.fichaTecnica), [product])

  const jsonLd = useMemo(() => {
    if (!product || !title) return null
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: title,
      sku: product.codigo || undefined,
      mpn: product.codigoComer || undefined,
      description: product.descripcion || `Repuesto ${title} marca ${product.marcaNombre || ''} en BRAKSY Repuestos.`,
      image: images.length ? images : undefined,
      brand: product.marcaNombre ? { '@type': 'Brand', name: product.marcaNombre } : undefined,
      category: product.categoryName || undefined,
      url: `${site}${canonicalPath}`
    }
  }, [product, title, canonicalPath, images, site])

  useDocumentMeta({
    title: product
      ? [title, product.marcaNombre, product.codigo ? `SKU ${product.codigo}` : '', 'BRAKSY'].filter(Boolean).join(' | ')
      : 'Producto | BRAKSY Repuestos',
    description: product?.descripcion
      || `${title}${product?.marcaNombre ? ` marca ${product.marcaNombre}` : ''}${product?.codigo ? `. Código ${product.codigo}` : ''}. Consulta disponibilidad en BRAKSY Repuestos, Ate, Lima.`,
    canonicalPath,
    ogImage: images[0]
      ? (images[0].startsWith('http') ? images[0] : `${site}${images[0]}`)
      : `${site}/images/hero-pumps.jpg`,
    jsonLd
  })

  const quoteHref = whatsappHref(
    `Hola, quiero cotizar este repuesto:\n\nProducto: ${title}\nCódigo: ${product?.codigo || 'N/A'}\nMarca: ${product?.marcaNombre || 'N/A'}\nCantidad: ${quantity}\n\n¿Tienen disponibilidad?`
  )
  const consultHref = whatsappHref(
    `Hola, tengo una consulta sobre este repuesto:\n\nProducto: ${title}\nCódigo: ${product?.codigo || 'N/A'}\n\n¿Me pueden ayudar?`
  )

  return (
    <PublicShell>
      <div className="pf-detail">
        <div className="pf-container">
          {isLoading && !product ? <DetailSkeleton /> : isError ? (
            <div className="pf-catalog__empty">
              <IconPart />
              <h1>No pudimos cargar la ficha</h1>
              <p>{error?.message || 'Revisa tu conexión e inténtalo otra vez.'}</p>
              <button type="button" className="pf-btn pf-btn--blue" onClick={() => refetch()}>Reintentar</button>
              <Link className="pf-detail__back" to="/repuestos"><IconArrowLeft /> Volver al catálogo</Link>
            </div>
          ) : !product ? (
            <div className="pf-catalog__empty">
              <IconPart />
              <h1>Repuesto no encontrado</h1>
              <p>La pieza que buscas no está disponible en este momento. Vuelve al catálogo o consúltanos por WhatsApp.</p>
              <Link className="pf-btn pf-btn--blue" to="/repuestos">Ver catálogo</Link>
            </div>
          ) : (
            <>
              <nav className="pf-detail__breadcrumb" aria-label="Migas de pan">
                <Link to="/">Inicio</Link>
                <IconChevronRight />
                <Link to="/repuestos">Catálogo</Link>
                {product.categoryName ? (
                  <>
                    <IconChevronRight />
                    <span>{product.categoryName}</span>
                  </>
                ) : null}
                <IconChevronRight />
                <span>{title}</span>
              </nav>

              <div className="pf-detail__grid">
                <div className="pf-detail__gallery">
                  {visibleImages.length > 1 ? (
                    <div className="pf-detail__thumbs">
                      {visibleImages.map((image) => (
                        <button
                          key={image}
                          type="button"
                          className={`pf-detail__thumb${image === currentImage ? ' is-active' : ''}`}
                          onClick={() => setSelectedImage(image)}
                          aria-label="Ver imagen"
                        >
                          <img src={image} alt="" />
                        </button>
                      ))}
                    </div>
                  ) : null}
                  <div className="pf-detail__mainimg">
                    {currentImage ? (
                      <img
                        src={currentImage}
                        alt={title}
                        onError={() => setImageErrors((previous) => new Set(previous).add(currentImage))}
                      />
                    ) : (
                      <span style={{ color: 'var(--pf-blue)' }}><IconPart size={90} /></span>
                    )}
                  </div>
                </div>

                <div className="pf-detail__info">
                  <p className="pf-detail__brand">{product.marcaNombre || 'Multimarca'}</p>
                  <h1 className="pf-detail__title">{title}</h1>
                  <p className="pf-detail__code">
                    Código <b>{product.codigo || 'a consultar'}</b>
                    {product.codigoComer ? <span> · Ref. {product.codigoComer}</span> : null}
                  </p>
                  <p className="pf-detail__desc">
                    {product.descripcion || 'Repuesto para transporte liviano y pesado. Consulta la aplicación exacta con un asesor antes de comprar.'}
                  </p>
                  <span className="pf-detail__status"><i /> Disponible para cotizar</span>

                  <div className="pf-detail__actions">
                    <div className="pf-qty">
                      <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Quitar una unidad">
                        <IconMinus />
                      </button>
                      <span>{quantity}</span>
                      <button type="button" onClick={() => setQuantity((value) => value + 1)} aria-label="Agregar una unidad">
                        <IconPlus />
                      </button>
                    </div>
                    <a className="pf-btn pf-btn--primary" href={quoteHref} target={quoteHref.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                      <IconWhatsApp /> Cotizar por WhatsApp
                    </a>
                    <a className="pf-btn pf-btn--outline" href={consultHref} target={consultHref.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                      Consultar disponibilidad
                    </a>
                  </div>

                  <div className="pf-detail__blocks">
                    <p className="pf-detail__block"><IconTruck /> <span><b>Envíos a provincias:</b> despacho diario por la agencia que elijas.</span></p>
                    <p className="pf-detail__block"><IconWarehouse /> <span><b>Recojo en Ate:</b> coordina tu visita por WhatsApp antes de venir.</span></p>
                    <p className="pf-detail__block"><IconShield /> <span><b>Garantía:</b> respaldo según fabricante. Conserva tu comprobante.</span></p>
                  </div>

                  <Link className="pf-detail__back" to="/repuestos"><IconArrowLeft /> Volver al catálogo</Link>
                </div>
              </div>

              <div className="pf-detail__sections">
                <section className="pf-detail__section">
                  <h2>Ficha técnica</h2>
                  {ficha.length ? (
                    <dl className="pf-specs">
                      {ficha.map((row, index) => (
                        <div className="pf-spec" key={`${row.label}-${index}`}>
                          <dt>{row.label || 'Especificación'}</dt>
                          <dd>{row.value || 'Consultar'}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className="pf-detail__desc">La ficha técnica de esta pieza se confirma con un asesor. Escríbenos por WhatsApp con el código {product.codigo || ''}.</p>
                  )}
                </section>
                <section className="pf-detail__section">
                  <h2>Cómo cotizar</h2>
                  <p className="pf-detail__desc">
                    Envíanos la cantidad y la aplicación de tu vehículo. Confirmamos disponibilidad y despacho antes de cerrar la compra.
                    Si la pieza no aparece en el catálogo, también la buscamos por código o foto.
                  </p>
                  <a className="pf-btn pf-btn--primary" href={quoteHref} target={quoteHref.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" style={{ marginTop: 14 }}>
                    <IconWhatsApp /> Cotizar ahora
                  </a>
                </section>
              </div>
            </>
          )}
        </div>
      </div>
      <FeatureIcons />
    </PublicShell>
  )
}
