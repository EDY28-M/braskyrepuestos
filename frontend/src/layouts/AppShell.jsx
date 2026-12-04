import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Footer from '@/components/layout/Footer';
import Header from '@/components/layout/Header';
import SidebarBrasky from '@/components/layout/SidebarBrasky';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { usePermissions } from '@/hooks/usePermissions';
import { routeLabels } from '@/configs/routeLabels';
import { readDisplayPreferences, saveDisplayPreferences } from '@/utils/displayPreferences';
import '@/styles/admincn.css';
import '@/styles/portal-shell.css';

export default function AppShell() {
  const [preferences, setPreferences] = useState(readDisplayPreferences);
  const density = preferences.compactTables ? 'compact' : 'comfortable';
  const { isVendedor } = usePermissions();
  const location = useLocation();
  const parts = location.pathname.split('/').filter(Boolean);
  const title = [parts[2], parts[1]].map(part => part && routeLabels[part.toLowerCase()]).find(Boolean) || 'Administración';

  useEffect(() => {
    document.body.dataset.adminDensity = density;
    return () => { delete document.body.dataset.adminDensity; };
  }, [density]);
  useEffect(() => { document.title = `${title} · BRAKSY`; }, [title, location.pathname]);

  const updatePreferences = patch => setPreferences(current => {
    const next = { ...current, ...patch };
    saveDisplayPreferences(next);
    return next;
  });

  return <SidebarProvider open={!preferences.sidebarMini} onOpenChange={open => updatePreferences({ sidebarMini: !open })}
    className='brasky-portal-shell' data-full-width={preferences.fullWidth} data-mini={preferences.sidebarMini}
    style={{ '--sidebar-width': '236px', '--sidebar-width-icon': '64px' }}>
    <a className='sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-100' href='#main-content'>Saltar al contenido</a>
    <SidebarBrasky seller={isVendedor()} />
    <SidebarInset className='portal-workspace flex flex-1 flex-col'>
      <Header density={density} onDensityChange={value => updatePreferences({ compactTables: value === 'compact' })}
        fullWidth={preferences.fullWidth} onFullWidthChange={value => updatePreferences({ fullWidth: value })} />
      <main id='main-content' className='portal-main min-w-0 flex-1'>
        <Outlet />
      </main>
      <Footer />
    </SidebarInset>
  </SidebarProvider>;
}
