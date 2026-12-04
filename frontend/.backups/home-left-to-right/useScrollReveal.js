import { useLayoutEffect } from 'react'

/**
 * Revela tarjetas, figuras y logos completos con una entrada suave.
 * Imagen y contenido de cada tarjeta aparecen juntos; los encabezados quedan estáticos.
 * Solo se activa en las vistas que llaman al hook (Inicio), así que los mismos
 * componentes reutilizados en catálogo o ficha no cambian de comportamiento.
 *
 * - IntersectionObserver: se revela una vez, al entrar en pantalla.
 * - MutationObserver: cubre contenido que llega después (productos de la API).
 * - Al terminar, se retira [data-reveal] para no interferir con los hover.
 * - prefers-reduced-motion: se muestra todo sin desplazamiento ni espera.
 */
// Incluye la entrada de 2.4s y la cascada máxima de 275ms.
const CLEANUP_AFTER = 3200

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

    const reveal = (element) => {
      element.classList.add('is-revealed')
      observer.unobserve(element)
      observed.delete(element)
      const timer = window.setTimeout(() => {
        element.removeAttribute('data-reveal')
        element.style.removeProperty('--pf-reveal-delay')
        timers.delete(timer)
      }, CLEANUP_AFTER)
      timers.add(timer)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) reveal(entry.target)
        })
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.01 }
    )

    const scan = () => {
      root.setAttribute('data-reveal-ready', '')
      root.querySelectorAll('[data-reveal]').forEach((element) => {
        if (observed.has(element) || element.classList.contains('is-revealed')) return
        if (!element.style.getPropertyValue('--pf-reveal-delay')) {
          const group = element.closest('section') || root
          const peers = Array.from(group.querySelectorAll('[data-reveal]'))
            .filter((peer) => !peer.classList.contains('is-revealed'))
          const index = Math.max(0, peers.indexOf(element))
          element.style.setProperty('--pf-reveal-delay', `${Math.min(index, 5) * 55}ms`)
        }
        observed.add(element)
        observer.observe(element)
      })
    }

    scan()

    const mutations = new MutationObserver((records) => {
      if (records.some((record) => record.addedNodes.length > 0)) scan()
    })
    mutations.observe(root, { childList: true, subtree: true })

    return () => {
      mutations.disconnect()
      observer.disconnect()
      observed.clear()
      timers.forEach((timer) => window.clearTimeout(timer))
      timers.clear()
      root.removeAttribute('data-reveal-ready')
    }
  }, [])
}
