import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import PublicShell from '../../../components/public/PublicShell.jsx'
import { publicProductsApi } from '../../../api/publicApi'
import { getPublicProductMedia } from '../../../components/public/productMedia.js'
import { resolveMediaUrl } from '../../../utils/mediaUrl'
import { extractIdFromSlug, getProductUrl } from '../../../utils/slugUtils'
import { parseFichaTecnica } from '../../../utils/fichaTecnica'
import { useDocumentMeta } from '../../../hooks/useDocumentMeta'
import {
  IconArrowLeft,
  IconChevronRight,
  IconClose,
  IconMinus,
  IconPart,
  IconPlus,
  IconSearch,
  IconWhatsApp
} from '../../../components/public/PublicIcons.jsx'
import { whatsappHref } from '../../../components/public/contact.js'
import FeatureIcons from '../../../components/public/FeatureIcons.jsx'
import { productSeo } from '../../../lib/publicSeo.js'
import { getCatalogUrl } from '../../../utils/slugUtils.js'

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
    <div role="status" aria-label="Cargando ficha del producto">
      <div className="pf-detail__grid" aria-hidden="true">
        <div className="pf-skeleton" style={{ padding: 0, border: 0 }}>
          <div className="pf-skeleton__img" style={{ aspectRatio: '1', borderRadius: 16 }} />
        </div>
        <div>
          <div className="pf-skeleton__line" style={{ width: '30%' }} />
          <div className="pf-skeleton__line" style={{ width: '90%', height: 28, marginTop: 18 }} />
          <div className="pf-skeleton__line" style={{ width: '65%' }} />
          <div className="pf-skeleton__line" style={{ width: '80%', marginTop: 24 }} />
          <div className="pf-skeleton__line" style={{ width: '60%' }} />
        </div>
      </div>
    </div>
  )
}

export default function ProductoDetalle() {
  const { id, productoSlug, leafSlug, marcaSlug } = useParams()
  const targetId = id || extractIdFromSlug(productoSlug) || extractIdFromSlug(leafSlug) || extractIdFromSlug(marcaSlug)
  return <ProductDetail key={targetId || 'missing'} targetId={targetId} />
}

function ProductDetail({ targetId }) {
  const location = useLocation()
  const navigate = useNavigate()
  const zoomDialog = useRef(null)
  const [selectedImage, setSelectedImage] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [imageErrors, setImageErrors] = useState(() => new Set())

  const { data: product, isPending, isError, error, refetch } = useQuery({
    queryKey: ['public-product', targetId],
    queryFn: () => publicProductsApi.getById(targetId),
    enabled: Boolean(targetId),
    placeholderData: undefined,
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

  const media = useMemo(() => getPublicProductMedia(product), [product])
  const images = useMemo(() => media.images.map(resolveMediaUrl), [media])
  const visibleImages = images.filter((image) => !imageErrors.has(image))
  const currentImage = selectedImage && !imageErrors.has(selectedImage) ? selectedImage : visibleImages[0] || ''
  const ficha = useMemo(() => parseFichaTecnica(product?.fichaTecnica), [product])

  const metadata = useMemo(() => productSeo(product, { site, images }), [product, site, images])
  useDocumentMeta({ ...metadata, analyticsReady: (Boolean(product) || isError) && location.pathname === canonicalPath })

  const quoteHref = whatsappHref(
    `Hola, quiero cotizar este repuesto:\n\nProducto: ${title}\nCódigo: ${product?.codigo || 'N/A'}\nMarca: ${product?.marcaNombre || 'N/A'}\nCantidad: ${quantity}\nEnlace: ${new URL(canonicalPath, site).href}\n\n¿Tienen disponibilidad?`
  )
  const consultHref = whatsappHref(
    `Hola, tengo una consulta sobre este repuesto:\n\nProducto: ${title}\nCódigo: ${product?.codigo || 'N/A'}\nEnlace: ${new URL(canonicalPath, site).href}\n\n¿Me pueden ayudar?`
  )

  return (
    <PublicShell>
      <div className="pf-detail">
        <div className="pf-container pf-detail__container">
          {targetId && isPending ? <DetailSkeleton /> : isError && error?.response?.status !== 404 ? (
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
                    <Link to={getCatalogUrl({ categoryName: product.categoryName })}>{product.categoryName}</Link>
                  </>
                ) : null}
                <IconChevronRight />
                <span>{title}</span>
              </nav>

              <div className="pf-detail__grid">
                <div className="pf-detail__gallery">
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
                    {currentImage ? (
                      <button
                        type="button"
                        className="pf-detail__zoom-trigger"
                        onClick={() => zoomDialog.current?.showModal()}
                        aria-label={`Ampliar imagen de ${title}`}
                      >
                        <IconSearch />
                      </button>
                    ) : null}
                  </div>
                  {visibleImages.length > 1 ? (
                    <div className="pf-detail__thumbs" aria-label="Imágenes del producto">
                      {visibleImages.map((image, index) => (
                        <button
                          key={image}
                          type="button"
                          className={`pf-detail__thumb${image === currentImage ? ' is-active' : ''}`}
                          onClick={() => setSelectedImage(image)}
                          aria-label={`Ver imagen ${index + 1} de ${title}`}
                          aria-pressed={image === currentImage}
                        >
                          <img src={image} alt="" />
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="pf-detail__info">
                  <p className="pf-detail__brand">{product.marcaNombre ? <Link to={getCatalogUrl({ brandName: product.marcaNombre })}>{product.marcaNombre}</Link> : 'Multimarca'}</p>
                  <h1 className="pf-detail__title">{title}</h1>
                  <p className="pf-detail__price">Consultar precio</p>
                  <p className="pf-detail__code">
                    Código <b>{product.codigo || 'a consultar'}</b>
                  </p>
                  <p className="pf-detail__seller">Vendido por BRAKSY Repuestos</p>
                  {product.categoryName ? <p className="pf-detail__category">Categoría: <Link to={getCatalogUrl({ categoryName: product.categoryName })}>{product.categoryName}</Link></p> : null}
                  <p className="pf-detail__desc">
                    {product.descripcion || 'Repuesto para transporte liviano y pesado. Consulta la aplicación exacta con un asesor antes de comprar.'}
                  </p>
                  <div className="pf-detail__purchase">
                    <p className="pf-detail__quantity-label" id="product-quantity-label">Cantidad:</p>
                    <div className="pf-qty" role="group" aria-labelledby="product-quantity-label">
                      <button type="button" disabled={quantity === 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Quitar una unidad">
                        <IconMinus />
                      </button>
                      <span role="status" aria-live="polite" aria-atomic="true">{quantity}</span>
                      <button type="button" onClick={() => setQuantity((value) => value + 1)} aria-label="Agregar una unidad">
                        <IconPlus />
                      </button>
                    </div>
                    <p className="pf-detail__status">Disponibilidad a confirmar</p>
                    <div className="pf-detail__actions">
                      <a className="pf-btn pf-btn--blue" href={quoteHref} target={quoteHref.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                        <IconWhatsApp /> Cotizar por WhatsApp
                      </a>
                      <a className="pf-btn pf-btn--outline" href={consultHref} target={consultHref.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                        Consultar disponibilidad
                      </a>
                    </div>
                  </div>

                  <Link className="pf-detail__back" to="/repuestos"><IconArrowLeft /> Volver al catálogo</Link>
                </div>
              </div>

              <dialog
                ref={zoomDialog}
                className="pf-detail__zoom"
                aria-label={`Imagen ampliada de ${title}`}
                onClick={(event) => { if (event.target === event.currentTarget) zoomDialog.current?.close() }}
              >
                <div className="pf-detail__zoom-content">
                  <button type="button" className="pf-detail__zoom-close" aria-label="Cerrar imagen ampliada" onClick={() => zoomDialog.current?.close()} autoFocus><IconClose /></button>
                  {currentImage ? <img src={currentImage} alt={title} /> : null}
                </div>
              </dialog>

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
