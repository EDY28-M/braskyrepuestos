import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconArrowRight, IconMapPin } from './PublicIcons.jsx'
import { usePublicSiteSettings } from '../../hooks/usePublicSiteSettings'
import { resolveMediaUrl } from '../../utils/mediaUrl'

export default function HeroSlider() {
  const { pageContent } = usePublicSiteSettings()
  const slides = pageContent.banners
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)
  const [animated, setAnimated] = useState(false)
  const touchStart = useRef(null)
  const reducedMotion = useRef(false)

  useEffect(() => {
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  useEffect(() => {
    if (paused || reducedMotion.current || slides.length < 2) return undefined
    const timer = window.setTimeout(() => {
      setAnimated(true)
      setCurrent((value) => (value + 1) % slides.length)
    }, 5000)
    return () => window.clearTimeout(timer)
  }, [paused, current, slides.length])

  const goTo = (index) => {
    setAnimated(true)
    setCurrent((index + slides.length) % slides.length)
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

  if (!slides.length) return null
  const activeIndex = Math.min(current, slides.length - 1)
  const active = slides[activeIndex]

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
        {slides.map((slide, index) => (
          <article
            key={slide.id}
            className={`pf-hero__slide${index === activeIndex ? ' is-active' : ''}`}
            aria-hidden={index !== activeIndex}
          >
            <picture>
              <source media="(max-width: 740px)" srcSet={resolveMediaUrl(slide.mobileImageUrl || slide.imageUrl)} />
              <img
                className="pf-hero__image"
                src={resolveMediaUrl(slide.imageUrl)}
                alt={slide.alt}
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
          <p className="pf-hero__service">
            <IconMapPin />
            <span><span className="pf-hero__service-phrase">Atención presencial en Ate, Lima</span>{' · '}<span className="pf-hero__service-phrase">Envíos a todo el Perú</span></span>
          </p>
          {active.link.startsWith('/#') ? (
            <a className="pf-btn pf-btn--primary pf-hero__cta" href={active.link}>{active.buttonText} <IconArrowRight /></a>
          ) : (
            <Link className="pf-btn pf-btn--primary pf-hero__cta" to={active.link}>{active.buttonText} <IconArrowRight /></Link>
          )}
        </div>

        {slides.length > 1 && <div className="pf-hero__dots" role="tablist" aria-label="Seleccionar banner">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`Ir al banner ${index + 1}`}
              className={`pf-hero__dot${index === activeIndex ? ' is-active' : ''}`}
              onClick={() => goTo(index)}
            />
          ))}
        </div>}

        {slides.length > 1 && <div className="pf-hero__progress" aria-hidden="true">
          <span key={activeIndex} className={paused ? 'is-paused' : ''} />
        </div>}
      </div>
    </section>
  )
}
