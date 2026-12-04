import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getPublicProductMedia } from './productMedia.js'
import { resolveMediaUrl } from '../../utils/mediaUrl'
import { getProductUrl } from '../../utils/slugUtils'
import { IconPart, IconWhatsApp } from './PublicIcons.jsx'
import { whatsappHref } from './contact.js'

function productTitle(product) {
  if (!product?.producto) return 'Repuesto'
  if (!product.codigo) return product.producto
  try {
    const escaped = String(product.codigo).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return product.producto.replace(new RegExp(`\\s*\\(?${escaped}\\)?`, 'gi'), '').trim() || product.producto
  } catch {
    return product.producto
  }
}

export default function ProductCard({ product, priority = false }) {
  const [imageFailed, setImageFailed] = useState(false)
  const title = productTitle(product)
  const media = getPublicProductMedia(product)
  const rawImage = media.images[0]
  const image = rawImage ? resolveMediaUrl(rawImage) : ''
  const url = getProductUrl(product)
  const productLink = new URL(url, import.meta.env.VITE_SITE_URL || window.location.origin).href
  const code = product?.codigo || product?.Codigo || ''
  const quote = whatsappHref(
    `Hola, quiero cotizar este repuesto:\n\nProducto: ${title}\nCódigo: ${code || 'por confirmar'}\nMarca: ${product?.marcaNombre || 'por confirmar'}\nEnlace: ${productLink}\n\n¿Tienen disponibilidad?`
  )

  return (
    <article className="pf-product" data-reveal>
      <div className="pf-product__media">
        {media.illustrative ? <span className="pf-product__reference">Imagen referencial</span> : null}
        <Link className="pf-product__image-link" to={url} aria-label={`Ver ${title}`}>
          {image && !imageFailed ? (
            <img
              className="pf-product__image"
              src={image}
              alt={title}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <span className="pf-product__placeholder" aria-hidden="true"><IconPart /></span>
          )}
        </Link>
        <a
          className="pf-product__quote"
          href={quote}
          target={quote.startsWith('http') ? '_blank' : undefined}
          rel={quote.startsWith('http') ? 'noopener noreferrer' : undefined}
          aria-label={`Cotizar ${title} por WhatsApp`}
        >
          Cotizar + <IconWhatsApp />
        </a>
      </div>
      <div className="pf-product__body">
        <span className="pf-product__brand">
          {product?.marcaNombre || 'Multimarca'} · {product?.categoryName || 'Repuesto'}
        </span>
        <Link className="pf-product__title" to={url}>{title}</Link>
        <p className="pf-product__price">
          <span className="pf-product__code">{code || 'Código a consultar'}</span>
          <span className="pf-product__note">Consultar precio</span>
        </p>
      </div>
    </article>
  )
}
