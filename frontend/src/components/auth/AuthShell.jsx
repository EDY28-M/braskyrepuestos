import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'

import '@/styles/admincn.css'
import '@/styles/admin-auth.css'

/**
 * Shell de autenticación de BRAKSY: tarjeta partida con la foto del taller
 * (panel azul noche) y el formulario a la derecha. Inspirado en la composición
 * del login de tutoría, con la paleta y la marca de BRAKSY.
 */
export default function AuthShell({ children }) {
  return (
    <main className='braksy-auth'>
      <div className='braksy-auth-frame'>
        <aside className='braksy-auth-story' aria-label='BRAKSY Repuestos, panel de gestión'>
          <img
            className='braksy-auth-photo'
            src='/auth/taller-mecanico.jpg'
            alt=''
            width='1100'
            height='1650'
            fetchPriority='high'
            decoding='async'
          />
          <div className='braksy-auth-shade' aria-hidden='true' />

          <Link to='/repuestos' className='braksy-auth-brand' aria-label='BRAKSY, catálogo público'>
            <span className='braksy-auth-logo'>
              <img src='/brand/braksy-original.png' alt='' width='1448' height='1086' />
            </span>
            <span className='braksy-auth-brand-text'>
              BRAKSY
              <small>Repuestos</small>
            </span>
          </Link>

          <div className='braksy-auth-pitch'>
            <span className='braksy-auth-eyebrow'>
              <span className='braksy-auth-eyebrow-bar' aria-hidden='true' />
              Panel de gestión
            </span>
            <h2>Repuestos para<br />seguir en marcha.</h2>
            <p>Administra tu catálogo, marcas y publicaciones desde un solo lugar.</p>
          </div>

          <p className='braksy-auth-story-foot'>Coreanos · Japoneses · Chinos</p>
        </aside>

        <section className='braksy-auth-panel' aria-label='Acceso al panel de BRAKSY'>
          <div className='braksy-auth-panel-top'>
            <span className='braksy-auth-secure'>
              <ShieldCheck size={13} aria-hidden='true' />
              Acceso seguro
            </span>
          </div>
          <div className='braksy-auth-content'>{children}</div>
          <footer className='braksy-auth-foot'>
            <span>© {new Date().getFullYear()} BRAKSY Repuestos</span>
            <Link to='/repuestos' target='_blank' rel='noopener noreferrer'>Catálogo público</Link>
          </footer>
        </section>
      </div>
    </main>
  )
}
