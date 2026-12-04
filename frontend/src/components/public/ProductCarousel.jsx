import { useEffect, useRef, useState } from 'react'
import ProductCard from './ProductCard.jsx'
import { IconChevronLeft, IconChevronRight } from './PublicIcons.jsx'

function Skeleton() {
  return (
    <div className="pf-skeleton" aria-hidden="true">
      <div className="pf-skeleton__img" />
      <div className="pf-skeleton__line" />
      <div className="pf-skeleton__line short" />
    </div>
  )
}

export default function ProductCarousel({ products = [], isLoading = false, label = 'Productos' }) {
  const track = useRef(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  useEffect(() => {
    const node = track.current
    if (!node) return undefined
    const update = () => {
      setEdges({
        start: node.scrollLeft <= 4,
        end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 4
      })
    }
    update()
    node.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      node.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [products.length])

  const scrollBy = (direction) => {
    const node = track.current
    if (!node) return
    const first = node.querySelector('.pf-carousel__item')
    const amount = first ? first.getBoundingClientRect().width + 24 : node.clientWidth * 0.8
    node.scrollBy({ left: amount * direction, behavior: 'smooth' })
  }

  if (!isLoading && products.length === 0) return null

  return (
    <div className="pf-carousel">
      <div
        className={`pf-carousel__track${products.length > 0 && products.length < 4 ? ' is-centered' : ''}`}
        ref={track}
      >
        {isLoading && products.length === 0
          ? Array.from({ length: 4 }).map((_, index) => (
            <div className="pf-carousel__item" key={`skeleton-${index}`}><Skeleton /></div>
          ))
          : products.map((product, index) => (
            <div className="pf-carousel__item" key={product.id || product.codigo || index}>
              <ProductCard product={product} priority={index < 4} />
            </div>
          ))}
      </div>
      <div className="pf-carousel__nav" aria-label={`Navegar ${label}`}>
        <button
          type="button"
          className="pf-carousel__btn"
          onClick={() => scrollBy(-1)}
          disabled={edges.start}
          aria-label="Productos anteriores"
        >
          <IconChevronLeft />
        </button>
        <button
          type="button"
          className="pf-carousel__btn"
          onClick={() => scrollBy(1)}
          disabled={edges.end}
          aria-label="Productos siguientes"
        >
          <IconChevronRight />
        </button>
      </div>
    </div>
  )
}
