import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LogOutIcon, Settings2Icon, StoreIcon, UserIcon } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog.tsx'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useSidebar } from '@/components/ui/sidebar'
import { Toggle } from '@/components/admin/Controls'
import { useAuth } from '@/context/AuthContext'
import { useSessionActions } from '@/hooks/useSessionActions'

export default function ProfileDropdown({ density, onDensityChange }) {
  const { user } = useAuth()
  const { signingOut, signOut } = useSessionActions()
  const { open, setOpen } = useSidebar()
  const [detail, setDetail] = useState(null)
  const initials = (user?.username || 'BR').slice(0, 2).toUpperCase()

  return <>
    <DropdownMenu>
      <DropdownMenuTrigger aria-label='Abrir perfil de usuario' render={<Button variant='ghost' size='icon' className='relative rounded-full hover:bg-transparent' />}>
        <Avatar><AvatarFallback>{initials}</AvatarFallback></Avatar>
        <span className='ring-card absolute right-0 bottom-0 block size-2 rounded-full bg-green-600 ring-2' />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-64 max-w-[calc(100vw-2rem)]'>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='flex items-center gap-3 px-2 py-3 font-normal'>
            <Avatar className='size-10 shrink-0'><AvatarFallback>{initials}</AvatarFallback></Avatar>
            <div className='flex min-w-0 flex-col gap-0.5'>
              <span className='text-foreground truncate text-sm font-semibold'>{user?.username || 'Usuario'}</span>
              <span className='text-muted-foreground text-xs'>{user?.role}</span>
              {user?.email && <span className='text-muted-foreground truncate text-xs'>{user.email}</span>}
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => setDetail('profile')}><UserIcon />Mi perfil</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setDetail('display')}><Settings2Icon />Ajustes de pantalla</DropdownMenuItem>
          <DropdownMenuItem nativeButton={false} render={<Link to='/repuestos' target='_blank' rel='noopener noreferrer' />}><StoreIcon />Catálogo público</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem variant='destructive' onClick={signOut} disabled={signingOut}><LogOutIcon />{signingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
    <Dialog open={Boolean(detail)} onOpenChange={value => { if (!value) setDetail(null) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{detail === 'profile' ? 'Mi perfil' : 'Ajustes de pantalla'}</DialogTitle>
          <DialogDescription>{detail === 'profile' ? 'Información de la sesión actual.' : 'Estas preferencias se guardan en este navegador.'}</DialogDescription>
        </DialogHeader>
        {detail === 'profile' ? <dl className='grid gap-5 text-sm'>
          {[['Usuario', user?.username], ['Correo electrónico', user?.email || 'Sin correo asociado'], ['Rol', user?.role]].map(([label, value]) => <div key={label}><dt className='text-muted-foreground mb-1 text-xs'>{label}</dt><dd className='break-words'>{value}</dd></div>)}
        </dl> : <div className='grid gap-6'>
          <div className='flex items-center justify-between gap-4'><span>Menú lateral reducido</span><Toggle label='Menú lateral reducido' checked={!open} onChange={e => setOpen(!e.target.checked)} /></div>
          <div className='flex items-center justify-between gap-4'><span>Filas compactas</span><Toggle label='Filas compactas' checked={density === 'compact'} onChange={e => onDensityChange(e.target.checked ? 'compact' : 'comfortable')} /></div>
        </div>}
      </DialogContent>
    </Dialog>
  </>
}
