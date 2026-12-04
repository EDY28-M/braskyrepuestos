import { useLayoutEffect } from 'react'

/**
 * Reproduce la entrada de productos y logos de Funcar, medida en su tema real.
 * La secuencia avanza de izquierda a derecha; las tarjetas suben, no se recortan.
 * Imagen y contenido de cada tarjeta aparecen juntos; los encabezados quedan estáticos.
 * Solo se activa en las vistas que llaman al hook (Inicio), así que los mismos
 * componentes reutilizados en catálogo o ficha no cambian de comportamiento.
 *
 * - IntersectionObserver: se revela una vez, al entrar en pantalla.
 * - MutationObserver: cubre contenido que llega después (productos de la API).
 * - Al terminar, se retira [data-reveal] para no interferir con los hover.
 * - prefers-reduced-motion: se muestra todo sin desplazamiento ni espera.
 */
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

    const groups = new Map()
    const running = new Map()
    const covered = () => document.documentElement.hasAttribute('data-scroll-restoring')
      || !!document.querySelector('#boot-splash:not(.is-hidden)')

    const finish = element => {
      element.classList.add('is-revealed')
      element.removeAttribute('data-reveal')
      running.get(element)?.forEach(animation => animation.cancel())
      running.delete(element)
    }

    const reveal = (element, delay) => {
      if (element.classList.contains('is-revealed')) return
      if (motion?.matches) { finish(element); return }
      element.classList.add('is-revealed')
      const brand = element.classList.contains('pf-brands__item')
      const distance = brand ? 30 : innerWidth < 1000 ? 35 : 60
      const animations = [
        element.animate({ opacity: [0, 1], transform: [`translateY(${distance}px)`, 'translateY(0)'] }, {
          duration: brand ? 300 : 600, delay, easing: 'ease', fill: 'backwards',
        }),
      ]
      running.set(element, animations)
      Promise.all(animations.map(animation => animation.finished))
        .then(() => { if (running.get(element) === animations) finish(element) })
        .catch(() => {}) // Cancelar al salir de la página o enfocar una tarjeta es normal.
    }

    const revealGroup = group => {
      if (covered()) return
      const state = groups.get(group)
      if (!state?.observing) return
      state.observer.disconnect()
      state.observing = false
      const brand = group.classList.contains('pf-brands__track')
      group.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((element, index) => {
        // Fórmulas del ProductList y LogoList de Funcar; se anima la fila completa.
        const delay = brand ? 100 * index : 100 * index - Math.min(3 * index * index, 100 * index)
        reveal(element, delay)
      })
    }

    // La animación espera a que el scroll esté restaurado y el splash se retire.
    // Se reproduce en cada recarga, aunque los datos procedan del caché.
    const revealVisible = () => {
      groups.forEach((state, group) => {
        if (!state.observing) return
        const rect = group.getBoundingClientRect()
        const brand = group.classList.contains('pf-brands__track')
        const visibleHeight = Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0)
        if (brand ? rect.bottom > -50 && rect.top < innerHeight + 50 : visibleHeight >= Math.min(50, rect.height)) revealGroup(group)
      })
    }
    const onFocus = event => {
      const element = event.target.closest('[data-reveal]')
      if (element) finish(element)
    }
    const onMotionChange = event => {
      if (event.matches) root.querySelectorAll('[data-reveal]').forEach(finish)
    }

    const observeGroup = group => {
      let state = groups.get(group)
      if (!state) {
        const brand = group.classList.contains('pf-brands__track')
        const observer = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) revealGroup(group)
        }, brand ? { rootMargin: '50px 0px', threshold: 0 }
          : { rootMargin: '0px', threshold: group.clientHeight > 0 ? Math.min(50 / group.clientHeight, 1) : 0 })
        state = { observer, observing: false }
        groups.set(group, state)
      }
      if (!state.observing) {
        state.observing = true
        state.observer.observe(group)
      }
    }

    const scan = () => {
      root.setAttribute('data-reveal-ready', '')
      const pending = new Set()
      root.querySelectorAll('[data-reveal]').forEach((element) => {
        if (element.classList.contains('is-revealed')) return
        const group = element.closest('.pf-carousel__track, .pf-brands__track, .pf-cats__grid')
        if (group) pending.add(group)
      })
      pending.forEach(observeGroup)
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
      groups.forEach(state => state.observer.disconnect())
      groups.clear()
      running.forEach(animations => animations.forEach(animation => animation.cancel()))
      running.clear()
      root.removeAttribute('data-reveal-ready')
    }
  }, [])
}
