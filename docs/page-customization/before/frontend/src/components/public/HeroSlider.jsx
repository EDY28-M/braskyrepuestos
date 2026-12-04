import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconArrowRight } from './PublicIcons.jsx'

const SLIDES = [
  {
    title: 'Repuestos para tu vehículo',
    foot: 'Ver catálogo',
    link: '/repuestos',
    desktop: '/images/editorial/hero-parts.webp',
    mobile: '/images/editorial/hero-parts-mobile.webp',
    dark: false
  },
  {
    title: 'Piezas para seguir en movimiento',
    foot: 'Explorar líneas',
    link: '/repuestos',
    desktop: '/images/editorial/hero-transmission.webp',
    mobile: '/images/editorial/hero-transmission-mobile.webp',
    dark: false
  },
  {
    title: 'Tu repuesto llega hasta donde estás',
    foot: 'Ver envíos',
    link: '/#envios',
    desktop: '/images/editorial/shipping-editorial.webp',
    mobile: '/images/editorial/shipping-editorial-mobile.webp',
    dark: false
  }
]

export default function HeroSlider() {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)
  const [animated, setAnimated] = useState(false)
  const touchStart = useRef(null)
  const reducedMotion = useRef(false)

  useEffect(() => {
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  useEffect(() => {
    if (paused || reducedMotion.current) return undefined
    const timer = window.setTimeout(() => {
      setAnimated(true)
      setCurrent((value) => (value + 1) % SLIDES.length)
    }, 5000)
    return () => window.clearTimeout(timer)
  }, [paused, current])

  const goTo = (index) => {
    setAnimated(true)
    setCurrent((index + SLIDES.length) % SLIDES.length)
  }

  const handleTouchStart = (event) => {
    touchStart.current = event.touches?.[0]?.clientX ?? null
  }

  const handleTouchEnd = (event) => {
    if (touchStart.current == null) return
    const end = event.changedTouches?.[0]?.clientX ?? touchStart.current
    const delta = end - touchStart.current
    touchStart.current = null
    if (Math.abs(delta) < 45) return
    goTo(current + (delta < 0 ? 1 : -1))
  }

  const active = SLIDES[current]

  return (
    <section
      className={`pf-hero${active.dark ? ' pf-hero--dark' : ''}${animated ? ' pf-hero--animated' : ''}`}
      aria-roledescription="carrusel"
      aria-label="Repuestos BRAKSY"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="pf-hero__viewport">
        {SLIDES.map((slide, index) => (
          <article
            key={slide.title}
            className={`pf-hero__slide${index === 2 ? ' pf-hero__slide--shipping' : ''}${index === current ? ' is-active' : ''}`}
            aria-hidden={index !== current}
          >
            <picture>
              <source media="(max-width: 740px)" srcSet={slide.mobile} />
              <img
                className="pf-hero__image"
                src={slide.desktop}
                alt=""
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={index === 0 ? 'high' : 'auto'}
              />
            </picture>
          </article>
        ))}

        <div className="pf-hero__card">
          <h1 className="pf-hero__title">Repuestos para transporte liviano y pesado</h1>
          <p className="pf-hero__origins">Coreanos <span aria-hidden="true">•</span> Japoneses <span aria-hidden="true">•</span> Chinos</p>
          {active.link.startsWith('/#') ? (
            <a className="pf-btn pf-btn--primary pf-hero__cta" href={active.link}>{active.foot} <IconArrowRight /></a>
          ) : (
            <Link className="pf-btn pf-btn--primary pf-hero__cta" to={active.link}>{active.foot} <IconArrowRight /></Link>
          )}
        </div>

        <div className="pf-hero__dots" role="tablist" aria-label="Seleccionar banner">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              role="tab"
              aria-selected={index === current}
              aria-label={`Ir al banner ${index + 1}`}
              className={`pf-hero__dot${index === current ? ' is-active' : ''}`}
              onClick={() => goTo(index)}
            />
          ))}
        </div>

        <div className="pf-hero__progress" aria-hidden="true">
          <span key={current} className={paused ? 'is-paused' : ''} />
        </div>
      </div>
    </section>
  )
}
