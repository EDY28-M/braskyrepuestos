import { Suspense } from 'react'
import { renderToString } from 'react-dom/server'
import { QueryClient, QueryClientProvider, dehydrate } from '@tanstack/react-query'
import { StaticRouter, Routes, Route } from 'react-router-dom'
import Inicio from './pages/Public/Inicio/Inicio.jsx'
import Productos from './pages/Public/Productos/Productos.jsx'
import ProductoDetalle from './pages/Public/ProductoDetalle/ProductoDetalle.jsx'
import PublicNotFound from './pages/Public/NotFound.jsx'
export { configureSeo, buildSeo, applySeoToHtml, shouldIntercept, safeJson } from '../functions/seo-html.js'
export { buildSitemapXml, isSitemapPath, robotsTxt } from '../functions/sitemap.js'

export function renderPage(url, entries, { at = Date.now(), kind } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity, staleTime: Infinity } } })
  for (const [key, data] of entries) client.setQueryData(key, data, { updatedAt: at })
  const page = Component => <Suspense fallback={null}><Component /></Suspense>
  const html = renderToString(<QueryClientProvider client={client}><StaticRouter location={url}>{kind === 'notFound' ? page(PublicNotFound) : <Routes>
    <Route path="/" element={page(Inicio)} />
    <Route path="/repuestos" element={page(Productos)} />
    <Route path="/repuestos/marcas/:marcaSlug" element={page(Productos)} />
    <Route path="/repuestos/:slug" element={page(Productos)} />
    <Route path="/repuestos/:categoriaSlug/:leafSlug" element={page(Productos)} />
    <Route path="/repuestos/:categoriaSlug/:marcaSlug/:productoSlug" element={page(ProductoDetalle)} />
  </Routes>}</StaticRouter><div className="toast-stack" aria-live="polite" aria-relevant="additions removals" /></QueryClientProvider>)
  const state = dehydrate(client)
  // A snapshot has one timestamp, so unchanged pages retain stable ETags.
  for (const query of state.queries) query.dehydratedAt = at
  client.clear()
  return { html, state }
}
