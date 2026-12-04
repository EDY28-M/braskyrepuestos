import { useEffect } from 'react'
import usePublicScrollPosition from '../../hooks/usePublicScrollPosition.js'
import PublicHeader from './PublicHeader.jsx'
import PublicFooter from './PublicFooter.jsx'
import WhatsAppFab from './WhatsAppFab.jsx'
import '@/styles/public-funcar.css'

export default function PublicShell({ children }) {
  usePublicScrollPosition()

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-public', '')
    return () => root.removeAttribute('data-public')
  }, [])

  return (
    <div className="pf-site">
      <PublicHeader />
      <main>{children}</main>
      <PublicFooter />
      <WhatsAppFab />
    </div>
  )
}
