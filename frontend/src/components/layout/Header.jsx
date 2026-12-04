import { Fragment } from 'react'

import { Link, useLocation } from 'react-router-dom'

import { StoreIcon } from 'lucide-react'

// Component Imports
import ModeToggle from '@/components/layout/ModeToggle'
import ProfileDropdown from '@/components/shared/ProfileDropdown'
import GlobalSearch from '@/components/system/GlobalSearch'
import CatalogAlerts from '@/components/system/CatalogAlerts'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'

import { routeLabels } from '@/configs/routeLabels'

const Header = ({ density, onDensityChange, fullWidth, onFullWidthChange }) => {
  const { pathname } = useLocation()

  const segments = pathname.split('/').filter(Boolean)
  const seller = segments[0] === 'vendedor'

  const crumbHref = index => '/' + segments.slice(0, index + 1).join('/')
  const routeLabel = segment => {
    const key = segment.toLowerCase()
    return routeLabels[key] || segment.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
  }

  return (
    <header className='compact-shell-header bg-background sticky top-0 z-50'>
      <div className='compact-shell-header-inner flex items-center justify-between gap-3 py-3 sm:gap-6'>
        <div className='flex min-w-0 items-center gap-4'>
          <SidebarTrigger className='portal-mobile-menu [&_svg]:size-5!' />
          <Separator orientation='vertical' className='hidden h-4! data-vertical:self-center sm:block' />
          <Breadcrumb className='hidden xl:block'>
            <BreadcrumbList>
              {segments.map((segment, index) => {
                const isLast = index === segments.length - 1
                const label = index === 0 ? (seller ? 'Ventas' : 'Panel') : routeLabel(segment)

                return (
                  <Fragment key={crumbHref(index)}>
                    <BreadcrumbItem>
                      {isLast ? <BreadcrumbPage>{label}</BreadcrumbPage> : <BreadcrumbLink render={<Link to={crumbHref(index)} />}>{label}</BreadcrumbLink>}
                    </BreadcrumbItem>
                    {!isLast && <BreadcrumbSeparator />}
                  </Fragment>
                )
              })}
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <div className='flex min-w-0 flex-1 items-center justify-end gap-1.5'>
          <GlobalSearch />
          <CatalogAlerts seller={seller} />
          <Button variant='ghost' size='icon' render={<Link to='/repuestos' target='_blank' />} nativeButton={false} className='max-md:hidden'>
            <StoreIcon />
            <span className='sr-only'>Ver catálogo público</span>
          </Button>
          <ModeToggle />
          <ProfileDropdown density={density} onDensityChange={onDensityChange} fullWidth={fullWidth} onFullWidthChange={onFullWidthChange} />
        </div>
      </div>
    </header>
  )
}

export default Header
