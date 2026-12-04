#!/usr/bin/env node
// Anonymous server rendering for every visitor. Private routes remain with nginx.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
const directory = path.dirname(fileURLToPath(import.meta.url))
const root = process.env.SEO_DIST_DIR || path.resolve(directory, '../dist')
const port = Number(process.env.SEO_PORT || 8789)
const modulePath = process.env.SEO_RENDER_MODULE || path.resolve(directory, '../server-dist/render.mjs')
const { configureSeo, buildSeo, applySeoToHtml, renderPage, buildSitemapXml, isSitemapPath, robotsTxt, safeJson } = await import(pathToFileURL(modulePath).href)
configureSeo(process.env)
const template = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
const manifest = JSON.parse(fs.readFileSync(path.join(root, '.vite/manifest.json'), 'utf8'))
const assets = new Set()
const preload = new Set()
function collect(key) {
  const entry = manifest[key]
  if (!entry || preload.has(entry.file)) return
  if (entry.file.endsWith('.js')) preload.add(entry.file)
  for (const css of entry.css || []) assets.add(css)
  for (const imported of entry.imports || []) collect(imported)
}
for (const key of Object.keys(manifest)) if (/src\/pages\/Public\//.test(key)) collect(key)
const links = [...assets].map(file => `<link rel="stylesheet" href="/${file}" />`).join('') + [...preload].map(file => `<link rel="modulepreload" href="/${file}" />`).join('')
function send(req, res, status, body, type, extra = {}) {
  const headers = { 'content-type': type, 'x-content-type-options': 'nosniff', 'cache-control': 'public, max-age=0, must-revalidate', ...extra }
  if (status === 200) {
    headers.etag = `"${createHash('sha256').update(body).digest('hex')}"`
    // nginx may weaken the validator after gzip; GET/HEAD use weak comparison.
    const validators = String(req.headers['if-none-match'] || '').split(',').map(value => value.trim().replace(/^W\//, ''))
    if (validators.includes('*') || validators.includes(headers.etag)) { res.writeHead(304, headers); res.end(); return }
  }
  headers['content-length'] = Buffer.byteLength(body)
  res.writeHead(status, headers)
  res.end(req.method === 'HEAD' ? undefined : body)
}
const server = http.createServer(async (req, res) => {
  try {
    if (!['GET', 'HEAD'].includes(req.method)) { send(req, res, 405, 'Method not allowed', 'text/plain; charset=utf-8', { Allow: 'GET, HEAD' }); return }
    if ((req.url || '').length > 3000) { send(req, res, 414, 'URI too long', 'text/plain; charset=utf-8'); return }
    const url = new URL(req.url || '/', 'http://127.0.0.1')
    if (url.pathname === '/healthz') { send(req, res, 200, 'ok\n', 'text/plain'); return }
    if (url.pathname === '/robots.txt') { send(req, res, 200, robotsTxt(), 'text/plain; charset=utf-8'); return }
    if (isSitemapPath(url.pathname)) {
      const xml = await buildSitemapXml(url.pathname)
      send(req, res, xml ? 200 : 404, xml || 'Not found', xml ? 'application/xml; charset=utf-8' : 'text/plain; charset=utf-8')
      return
    }
    if (/^\/(admin|vendedor|login|api|assets)(\/|$)/.test(url.pathname) || /\.[a-z0-9]{1,8}$/i.test(url.pathname)) {
      send(req, res, 404, 'Not found', 'text/plain; charset=utf-8', { 'X-Robots-Tag': 'noindex, nofollow' }); return
    }
    const seo = await buildSeo(url)
    if (seo.redirectTo) { send(req, res, 301, '', 'text/plain', { Location: seo.redirectTo }); return }
    const rendered = renderPage(url.pathname + url.search, seo.entries, seo)
    let html = applySeoToHtml(template, seo)
    html = html.replace('<html lang="es">', '<html lang="es" data-public="" data-surface="light">')
      .replace('<div id="root"></div>', () => `<div id="root" data-ssr="public" data-ssr-status="${seo.status}">${rendered.html}</div>`)
      .replace('</head>', () => `${links}<noscript><style>#boot-splash{display:none}</style></noscript><script type="application/json" id="brasky-public-state">${safeJson(rendered.state)}</script>\n</head>`)
    const verification = process.env.BRASKY_GSC_VERIFICATION || ''
    if (/^[A-Za-z0-9_-]{10,200}$/.test(verification)) html = html.replace('</head>', `<meta name="google-site-verification" content="${verification}" />\n</head>`)
    send(req, res, seo.status, html, 'text/html; charset=utf-8', { 'X-Robots-Tag': seo.robots || 'index, follow, max-image-preview:large' })
  } catch (error) {
    console.error('Public SSR request failed:', error.message)
    send(req, res, 503, 'El catálogo está temporalmente fuera de servicio. Inténtalo de nuevo en unos momentos.', 'text/plain; charset=utf-8', { 'cache-control': 'no-store', 'Retry-After': '30' })
  }
})
server.listen(port, '127.0.0.1', () => console.log(`BRAKSY public SSR ready on 127.0.0.1:${port}`))
