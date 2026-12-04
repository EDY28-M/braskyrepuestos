import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { isPublicQuery } from '../lib/publicQueryCache.js'

const STORAGE_KEY = 'brasky:public-scroll-position'
let initialReload = performance.getEntriesByType('navigation')[0]?.type === 'reload'

function savedPosition(route) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY))
    if (saved?.route === route && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      return { x: Math.max(0, saved.x), y: Math.max(0, saved.y) }
    }
  } catch {
    // El navegador puede bloquear el almacenamiento de la sesión.
  }
  return null
}

export default function usePublicScrollPosition() {
  const { pathname, search, hash, key } = useLocation()
  const navigationType = useNavigationType()
  const queryClient = useQueryClient()
  const route = pathname + search + hash
  const initialized = useRef(false)
  const reload = useRef(null)

  useLayoutEffect(() => {
    if (!initialized.current) {
      initialized.current = true
      if (initialReload && navigationType === 'POP') {
        reload.current = { key, route, position: savedPosition(route) }
      }
      initialReload = false
    }

    if (reload.current?.key !== key || reload.current?.route !== route) {
      reload.current = null
      window.__braskyCompleteScrollRestore?.()
      if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      return undefined
    }

    const position = reload.current.position
    if (!position) {
      window.__braskyCompleteScrollRestore?.()
      return undefined
    }

    let active = true
    let frame = 0
    let observer
    let timeout
    let unsubscribe
    let stableHeight = null
    const images = new Map()
    const decoded = new WeakSet()
    const decoding = new WeakSet()
    const previousRestoration = window.__braskyReloadScroll?.previousRestoration ?? history.scrollRestoration
    history.scrollRestoration = 'manual'

    const stop = (show = true) => {
      active = false
      cancelAnimationFrame(frame)
      observer?.disconnect()
      unsubscribe?.()
      clearTimeout(timeout)
      images.forEach((handler, image) => {
        image.removeEventListener('load', handler)
        image.removeEventListener('error', handler)
      })
      images.clear()
      history.scrollRestoration = previousRestoration
      for (const event of ['wheel', 'touchstart', 'pointerdown']) {
        window.removeEventListener(event, stop)
      }
      window.removeEventListener('keydown', onKeyDown)
      if (show) window.__braskyCompleteScrollRestore?.()
    }

    const onKeyDown = (event) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) stop()
    }

    const restore = () => {
      if (!active) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!active) return
        window.scrollTo({ left: position.x, top: position.y, behavior: 'instant' })

        const waitingForData = queryClient.getQueryCache().findAll().some(query => isPublicQuery(query)
          && query.state.data === undefined
          && query.state.status === 'pending'
          && (query.state.fetchStatus === 'fetching' || query.isActive()))
        let waitingForImages = false
        document.querySelectorAll('.pf-site img').forEach(image => {
          const rect = image.getBoundingClientRect()
          if (rect.bottom <= 0 || rect.top >= innerHeight || rect.right <= 0 || rect.left >= innerWidth) return
          if (!image.complete) {
            waitingForImages = true
            image.loading = 'eager'
            if (!images.has(image)) {
              const ready = () => {
                image.removeEventListener('load', ready)
                image.removeEventListener('error', ready)
                images.delete(image)
                restore()
              }
              images.set(image, ready)
              image.addEventListener('load', ready)
              image.addEventListener('error', ready)
            }
          } else if (image.naturalWidth && image.decode && !decoded.has(image)) {
            waitingForImages = true
            if (!decoding.has(image)) {
              decoding.add(image)
              image.decode().catch(() => {}).then(() => {
                decoded.add(image)
                restore()
              })
            }
          }
        })

        const height = document.documentElement.scrollHeight
        const target = Math.min(position.y, Math.max(0, height - innerHeight))
        const ready = !waitingForData && !waitingForImages && document.fonts?.status !== 'loading'
          && Math.abs(window.scrollY - target) <= 2
        if (!ready) {
          stableHeight = null
          return
        }
        // Se muestra el primer frame solo después de dos layouts estables.
        if (stableHeight !== height) {
          stableHeight = height
          restore()
          return
        }
        window.__braskyCompleteScrollRestore?.()
        stop(false)
      })
    }

    // La página queda cubierta mientras recupera datos, fuentes, imágenes y altura.
    const site = document.querySelector('.pf-site')
    if (site && typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(restore)
      observer.observe(site)
    }
    unsubscribe = queryClient.getQueryCache().subscribe(restore)
    for (const event of ['wheel', 'touchstart', 'pointerdown']) {
      window.addEventListener(event, stop, { passive: true })
    }
    window.addEventListener('keydown', onKeyDown)
    document.fonts?.ready.then(restore)
    timeout = window.setTimeout(stop, 8000)
    restore()
    return () => stop(false)
  }, [route, key, hash, navigationType, queryClient])

  useEffect(() => {
    const save = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ route, x: window.scrollX, y: window.scrollY }))
      } catch {
        // Sin almacenamiento se conserva la restauración nativa del navegador.
      }
    }
    window.addEventListener('pagehide', save)
    return () => window.removeEventListener('pagehide', save)
  }, [route])

  useEffect(() => {
    if (!hash || (reload.current?.key === key && reload.current?.route === route)) return undefined
    let id
    try {
      id = decodeURIComponent(hash.slice(1))
    } catch {
      return undefined
    }
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [pathname, hash, key, route])
}
