import { Link } from 'react-router-dom'

import themeConfig from '@/configs/themeConfig'

const Footer = () => {
  return (
    <footer>
      <div className='compact-shell-footer-inner text-muted-foreground flex w-full items-center justify-between gap-3 py-3 max-sm:flex-col sm:gap-6'>
        <p className='text-sm text-balance max-sm:text-center'>
          {`©${new Date().getFullYear()} `}
          <Link to={themeConfig.publicCatalogUrl} className='text-primary underline underline-offset-4 hover:no-underline'>
            BRAKSY Repuestos
          </Link>
          {' — Gestión de catálogo'}
        </p>
        <div className='flex items-center gap-5 max-sm:hidden'>
          <Link
            to={themeConfig.publicCatalogUrl}
            className='text-muted-foreground hover:text-foreground text-sm transition duration-300'
          >
            Catálogo público
          </Link>
          <Link
            to='/nosotros'
            className='text-muted-foreground hover:text-foreground text-sm transition duration-300'
          >
            Nosotros
          </Link>
        </div>
      </div>
    </footer>
  )
}

export default Footer
