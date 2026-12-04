import { dehydrate, hydrate } from '@tanstack/react-query'
import { SITE_SETTINGS_REVISION_KEY } from './siteContent.js'

export const PUBLIC_CACHE_KEY = 'brasky:public-query-cache:v1'
export const PUBLIC_CACHE_MAX_AGE = 10 * 60 * 1000
const PUBLIC_KEYS = new Set([
  'public-products', 'public-product', 'public-featured-products',
  'public-categories', 'public-brands', 'public-site-settings',
])

export const isPublicQuery = query => PUBLIC_KEYS.has(query?.queryKey?.[0])

// Se hidrata antes de montar React: las consultas públicas recuperan datos reales
// en su primer render. Nunca se persisten consultas ni mutaciones del panel.
export function initializePublicQueryCache(queryClient, { storage, namespace = 'real' } = {}) {
  try {
    storage ??= window.sessionStorage
  } catch {
    return () => {}
  }
  const key = `${PUBLIC_CACHE_KEY}:${namespace}`
  try {
    const saved = JSON.parse(storage.getItem(key))
    const age = Date.now() - saved?.timestamp
    if (saved?.version === 1 && age >= 0 && age < PUBLIC_CACHE_MAX_AGE && Array.isArray(saved.queries)) {
      hydrate(queryClient, {
        mutations: [],
        queries: saved.queries.filter(query => isPublicQuery(query)
          && Number.isFinite(query.state?.dataUpdatedAt)
          && Date.now() - query.state.dataUpdatedAt < PUBLIC_CACHE_MAX_AGE),
      })
    } else {
      storage.removeItem(key)
    }
  } catch {
    // Un caché corrupto o bloqueado no debe impedir abrir la página.
  }

  let timer
  const save = () => {
    clearTimeout(timer)
    const { queries } = dehydrate(queryClient, {
      shouldDehydrateMutation: () => false,
      shouldDehydrateQuery: query => isPublicQuery(query)
        && query.state.status === 'success'
        && Date.now() - query.state.dataUpdatedAt < PUBLIC_CACHE_MAX_AGE,
    })
    const recent = queries.sort((a, b) => b.state.dataUpdatedAt - a.state.dataUpdatedAt).slice(0, 40)
    while (recent.length) {
      const serialized = JSON.stringify({ version: 1, timestamp: Date.now(), queries: recent })
      if (serialized.length > 1_000_000) {
        if (recent.length === 1) recent.pop()
        else recent.splice(Math.floor(recent.length / 2))
        continue
      }
      try {
        storage.setItem(key, serialized)
        return
      } catch {
        recent.splice(Math.floor(recent.length / 2))
      }
    }
    try { storage.removeItem(key) } catch { /* Almacenamiento no disponible. */ }
  }
  const unsubscribe = queryClient.getQueryCache().subscribe(event => {
    if (!isPublicQuery(event.query)) return
    clearTimeout(timer)
    timer = setTimeout(save, 200)
  })
  globalThis.window?.addEventListener('pagehide', save)
  const onSettingsChanged = event => {
    if (event.key === SITE_SETTINGS_REVISION_KEY) {
      queryClient.invalidateQueries({ queryKey: ['public-site-settings'] })
    }
  }
  globalThis.window?.addEventListener('storage', onSettingsChanged)
  return () => {
    unsubscribe()
    clearTimeout(timer)
    globalThis.window?.removeEventListener('pagehide', save)
    globalThis.window?.removeEventListener('storage', onSettingsChanged)
  }
}
