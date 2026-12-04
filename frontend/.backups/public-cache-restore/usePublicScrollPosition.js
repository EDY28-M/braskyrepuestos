import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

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
      if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      return undefined
    }

    const position = reload.current.position
    if (!position) return undefined

    let active = true
    let frame = 0
    let observer
    let timeout
    const previousRestoration = history.scrollRestoration
    history.scrollRestoration = 'manual'

    const stop = () => {
      active = false
      cancelAnimationFrame(frame)
      observer?.disconnect()
      clearTimeout(timeout)
      history.scrollRestoration = previousRestoration
      for (const event of ['wheel', 'touchstart', 'pointerdown']) {
        window.removeEventListener(event, stop)
      }
      window.removeEventListener('keydown', onKeyDown)
    }

    const onKeyDown = (event) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) stop()
    }

    const restore = () => {
      if (!active) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (active) window.scrollTo({ left: position.x, top: position.y, behavior: 'instant' })
      })
    }

    // Los productos, las fuentes y las imágenes pueden recuperar la altura
    // después del primer render. Se reintenta sin interferir con el usuario.
    const site = document.querySelector('.pf-site')
    if (site && typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(restore)
      observer.observe(site)
    }
    for (const event of ['wheel', 'touchstart', 'pointerdown']) {
      window.addEventListener(event, stop, { passive: true })
    }
    window.addEventListener('keydown', onKeyDown)
    document.fonts?.ready.then(restore)
    timeout = window.setTimeout(stop, 5000)
    restore()
    return stop
  }, [route, key, hash, navigationType])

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
