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
const MOVE_DURATION = 3200
const FADE_DURATION = 2800
const STAGGER_STEP = 160

export default function useScrollReveal() {
  useLayoutEffect(() => {
    const root = document.querySelector('.pf-site > main')
    if (!root) return undefined

    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const reduce = motion?.matches
    const canObserve = typeof window.IntersectionObserver === 'function'
    const canAnimate = typeof Element.prototype.animate === 'function'

    if (reduce || !canObserve || !canAnimate) {
      root.querySelectorAll('[data-reveal]').forEach((element) => {
        element.classList.add('is-revealed')
        element.removeAttribute('data-reveal')
      })
      return undefined
    }

    const observed = new Set()
    const running = new Map()
    const easing = getComputedStyle(root).getPropertyValue('--pf-reveal-ease').trim()
      || 'cubic-bezier(0.5, 1, 0.89, 1)'
    const covered = () => document.documentElement.hasAttribute('data-scroll-restoring')
      || !!document.querySelector('#boot-splash:not(.is-hidden)')

    const finish = element => {
      observer.unobserve(element)
      observed.delete(element)
      element.classList.add('is-revealed')
      element.removeAttribute('data-reveal')
      running.get(element)?.forEach(animation => animation.cancel())
      running.delete(element)
    }

    const reveal = (element, delay) => {
      if (element.classList.contains('is-revealed')) return
      if (motion?.matches) { finish(element); return }
      element.classList.add('is-revealed')
      observer.unobserve(element)
      observed.delete(element)
      const brand = element.classList.contains('pf-brands__item')
      const options = { delay, easing, fill: 'backwards' }
      const animations = [
        element.animate([{ opacity: 0 }, { opacity: brand ? 0.72 : 1 }], { ...options, duration: FADE_DURATION }),
        element.animate([{ transform: `translateX(${brand ? -20 : -32}px)` }, { transform: 'none' }], { ...options, duration: MOVE_DURATION }),
      ]
      running.set(element, animations)
      Promise.all(animations.map(animation => animation.finished))
        .then(() => { if (running.get(element) === animations) finish(element) })
        .catch(() => {}) // Cancelar al salir de la página o enfocar una tarjeta es normal.
    }

    const revealGroup = entries => {
      if (covered()) return
      const groups = new Map()
      entries.forEach(entry => {
        if (entry.target.classList.contains('is-revealed')) return
        const group = entry.target.closest('.pf-carousel__track, .pf-cats__grid, .pf-brands__track, .pf-gallery')
          || entry.target.parentElement
        if (!groups.has(group)) groups.set(group, [])
        groups.get(group).push(entry)
      })
      groups.forEach(group => {
        group.sort((a, b) => a.boundingClientRect.left - b.boundingClientRect.left)
        group.forEach((entry, index) => reveal(entry.target, Math.min(index, 7) * STAGGER_STEP))
      })
    }

    // La animación espera a que el scroll esté restaurado y el splash se retire.
    // Se reproduce en cada recarga, aunque los datos procedan del caché.
    const revealVisible = () => {
      const entries = Array.from(root.querySelectorAll('[data-reveal]')).map(target => ({ target, boundingClientRect: target.getBoundingClientRect() }))
        .filter(({ boundingClientRect: rect }) => rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth)
      revealGroup(entries)
    }
    const onFocus = event => {
      const element = event.target.closest('[data-reveal]')
      if (element) finish(element)
    }
    const onMotionChange = event => {
      if (event.matches) root.querySelectorAll('[data-reveal]').forEach(finish)
    }

    const observer = new IntersectionObserver(
      entries => revealGroup(entries.filter(entry => entry.isIntersecting)),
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
    window.addEventListener('brasky:page-visible', revealVisible)
    root.addEventListener('focusin', onFocus)
    motion?.addEventListener?.('change', onMotionChange)

    const mutations = new MutationObserver((records) => {
      if (records.some((record) => record.addedNodes.length > 0)) scan()
    })
    mutations.observe(root, { childList: true, subtree: true })

    return () => {
      mutations.disconnect()
      window.removeEventListener('brasky:page-visible', revealVisible)
      root.removeEventListener('focusin', onFocus)
      motion?.removeEventListener?.('change', onMotionChange)
      observer.disconnect()
      observed.clear()
      running.forEach(animations => animations.forEach(animation => animation.cancel()))
      running.clear()
      root.removeAttribute('data-reveal-ready')
    }
  }, [])
}
