import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

// Component Imports
import Footer from '@/components/layout/Footer'
import Header from '@/components/layout/Header'
import SidebarBrasky from '@/components/layout/SidebarBrasky'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'

// Hooks
import { usePermissions } from '@/hooks/usePermissions'

import { routeLabels } from '@/configs/routeLabels'

// Capa de diseño AdminCN: solo la cargan las rutas admin/vendedor
import '@/styles/admincn.css'
import '@/styles/compact-shell.css'

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    try { return localStorage.getItem('brasky:sidebar:compact') === 'expanded' } catch { return false }
  })
  const [density, setDensity] = useState(() => {
    try { return localStorage.getItem('brasky:table-density') || 'comfortable' } catch { return 'comfortable' }
  })
  useEffect(() => {
    document.body.dataset.adminDensity = density
    try { localStorage.setItem('brasky:table-density', density) } catch { /* storage optional */ }
    return () => { delete document.body.dataset.adminDensity }
  }, [density])
  const updateSidebar = open => {
    setSidebarOpen(open)
    try { localStorage.setItem('brasky:sidebar:compact', open ? 'expanded' : 'collapsed') } catch { /* storage optional */ }
  }
  const { isVendedor } = usePermissions()
  const seller = isVendedor()
  const location = useLocation()
  const parts = location.pathname.split('/').filter(Boolean)

  const title =
    [parts[2], parts[1]].map(part => part && routeLabels[part.toLowerCase()]).find(Boolean) || 'Administración'

  useEffect(() => {
    document.title = `${title} · BRAKSY`
  }, [title, location.pathname])

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={updateSidebar} className='brasky-compact-shell' style={{ '--sidebar-width-icon': '76px' }}>
      <a className='sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-100' href='#main-content'>
        Saltar al contenido
      </a>
      <SidebarBrasky seller={seller} />
      <SidebarInset className='compact-shell-workspace flex flex-1 flex-col'>
        <Header density={density} onDensityChange={setDensity} />
        <main id='main-content' className='compact-shell-main min-w-0 flex-1'>
          <Outlet />
        </main>
        <Footer />
      </SidebarInset>
    </SidebarProvider>
  )
}
