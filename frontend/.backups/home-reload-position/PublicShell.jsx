import { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import PublicHeader from './PublicHeader.jsx'
import PublicFooter from './PublicFooter.jsx'
import WhatsAppFab from './WhatsAppFab.jsx'
import '@/styles/public-funcar.css'

export default function PublicShell({ children }) {
  const location = useLocation()

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-public', '')
    return () => root.removeAttribute('data-public')
  }, [])

  useLayoutEffect(() => {
    // Cada página pública empieza arriba, aunque se abra desde un listado largo.
    // Las anclas de Inicio conservan su navegación al bloque correspondiente.
    if (!location.hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (!location.hash) return undefined
    const id = decodeURIComponent(location.hash.replace('#', ''))
    const timer = window.setTimeout(() => {
      const target = document.getElementById(id)
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [location.pathname, location.hash])

  return (
    <div className="pf-site">
      <PublicHeader />
      <main>{children}</main>
      <PublicFooter />
      <WhatsAppFab />
    </div>
  )
}
