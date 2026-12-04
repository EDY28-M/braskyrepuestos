import { useLayoutEffect } from 'react'

/**
 * Revela tarjetas, figuras y logos completos de izquierda a derecha.
 * Imagen y contenido de cada tarjeta aparecen juntos; los encabezados quedan estáticos.
 * Solo se activa en las vistas que llaman al hook (Inicio), así que los mismos
 * componentes reutilizados en catálogo o ficha no cambian de comportamiento.
 *
 * - IntersectionObserver: se revela una vez, al entrar en pantalla.
 * - MutationObserver: cubre contenido que llega después (productos de la API).
 * - Al terminar, se retira [data-reveal] para no interferir con los hover.
 * - prefers-reduced-motion: se muestra todo sin desplazamiento ni espera.
 */
// La limpieza espera los 3.2s de entrada más el retardo de cada elemento.
const CLEANUP_AFTER = 3400
const STAGGER_STEP = 160

export default function useScrollReveal() {
  useLayoutEffect(() => {
    const root = document.querySelector('.pf-site > main')
    if (!root) return undefined

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const canObserve = typeof window.IntersectionObserver === 'function'

    if (reduce || !canObserve) {
      root.querySelectorAll('[data-reveal]').forEach((element) => {
        element.classList.add('is-revealed')
        element.removeAttribute('data-reveal')
      })
      return undefined
    }

    const observed = new Set()
    const timers = new Set()
    const frames = new Set()

    // Al recargar no se vuelve a animar lo que el usuario ya estaba mirando.
    // Las secciones que encuentre después conservan su entrada de izquierda a derecha.
    const showRestoredViewport = () => {
      root.querySelectorAll('[data-reveal]').forEach(element => {
        const rect = element.getBoundingClientRect()
        if (rect.bottom <= 0 || rect.top >= innerHeight || rect.right <= 0 || rect.left >= innerWidth) return
        observer.unobserve(element)
        observed.delete(element)
        element.style.transition = 'none'
        element.classList.add('is-revealed')
        element.removeAttribute('data-reveal')
        element.style.removeProperty('--pf-reveal-delay')
        const frame = requestAnimationFrame(() => {
          element.style.removeProperty('transition')
          frames.delete(frame)
        })
        frames.add(frame)
      })
    }

    const reveal = (element, delay) => {
      element.style.setProperty('--pf-reveal-delay', `${delay}ms`)
      element.classList.add('is-revealed')
      observer.unobserve(element)
      observed.delete(element)
      const timer = window.setTimeout(() => {
        element.removeAttribute('data-reveal')
        element.style.removeProperty('--pf-reveal-delay')
        timers.delete(timer)
      }, CLEANUP_AFTER + delay)
      timers.add(timer)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const groups = new Map()
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const group = entry.target.closest('.pf-carousel__track, .pf-cats__grid, .pf-brands__track, .pf-gallery')
            || entry.target.parentElement
          if (!groups.has(group)) groups.set(group, [])
          groups.get(group).push(entry)
        })
        groups.forEach((group) => {
          group.sort((a, b) => a.boundingClientRect.left - b.boundingClientRect.left)
          group.forEach((entry, index) => reveal(entry.target, Math.min(index, 7) * STAGGER_STEP))
        })
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.01 }
    )

    const scan = () => {
      root.setAttribute('data-reveal-ready', '')
      root.querySelectorAll('[data-reveal]').forEach((element) => {
        if (observed.has(element) || element.classList.contains('is-revealed')) return
        observed.add(element)
        observer.observe(element)
      })
    }

    scan()
    window.addEventListener('brasky:scroll-restored', showRestoredViewport)

    const mutations = new MutationObserver((records) => {
      if (records.some((record) => record.addedNodes.length > 0)) scan()
    })
    mutations.observe(root, { childList: true, subtree: true })

    return () => {
      mutations.disconnect()
      window.removeEventListener('brasky:scroll-restored', showRestoredViewport)
      observer.disconnect()
      observed.clear()
      timers.forEach((timer) => window.clearTimeout(timer))
      timers.clear()
      frames.forEach(frame => cancelAnimationFrame(frame))
      frames.clear()
      root.removeAttribute('data-reveal-ready')
    }
  }, [])
}
