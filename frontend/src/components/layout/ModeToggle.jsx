import { useEffect, useState } from 'react'

import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from 'lucide-react'

// Component Imports
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const STORAGE_KEY = 'brasky:theme'

const getSystemTheme = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

const getStoredTheme = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) || 'light'
  } catch {
    return 'light'
  }
}

const applyTheme = theme => {
  const root = document.documentElement
  if (!root.hasAttribute('data-admincn')) return
  const resolved = theme === 'system' ? getSystemTheme() : theme
  root.classList.toggle('dark', resolved === 'dark')
  root.setAttribute('data-surface', resolved)
  root.style.colorScheme = resolved
  root.style.backgroundColor = resolved === 'dark' ? '#171717' : '#ffffff'
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.content = resolved === 'dark' ? '#171717' : '#ffffff'
}

const options = [
  { value: 'light', label: 'Claro', icon: SunIcon },
  { value: 'dark', label: 'Oscuro', icon: MoonIcon },
  { value: 'system', label: 'Sistema', icon: MonitorIcon }
]

const ModeToggle = () => {
  const [theme, setTheme] = useState(getStoredTheme)

  useEffect(() => {
    applyTheme(theme)

    if (theme !== 'system') return

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyTheme('system')
    media.addEventListener('change', onChange)

    return () => media.removeEventListener('change', onChange)
  }, [theme])

  const setAndStore = value => {
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      /* sin almacenamiento */
    }
    setTheme(value)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant='ghost' size='icon' />} className='rounded-full'>
        <SunIcon className='size-5.5 scale-100 rotate-0 transition-all duration-300 dark:-rotate-90 dark:scale-0' />
        <MoonIcon className='absolute size-5.5 scale-0 rotate-90 transition-all duration-300 dark:scale-100 dark:rotate-0' />
        <span className='sr-only'>Cambiar tema</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='min-w-36'>
        <DropdownMenuGroup><DropdownMenuLabel className='py-1.5'>Tema</DropdownMenuLabel></DropdownMenuGroup>
        <DropdownMenuSeparator />
        {options.map(option => (
          <DropdownMenuItem key={option.value} onClick={() => setAndStore(option.value)} className='justify-between'>
            <span className='flex items-center gap-2'>
              <option.icon className='size-4' />
              <span>{option.label}</span>
            </span>
            {theme === option.value && <CheckIcon className='size-4' />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ModeToggle
