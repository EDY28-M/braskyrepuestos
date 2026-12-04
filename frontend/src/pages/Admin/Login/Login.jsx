import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { EyeIcon, EyeOffIcon, LoaderCircleIcon, LockKeyhole, UserRound } from 'lucide-react'

// Component Imports
import AuthShell from '@/components/auth/AuthShell'

import { useAuth } from '../../../context/AuthContext'
import { useNotification } from '../../../context/NotificationContext'
import { isAdmin } from '../../../utils/permissions'
import { productKeys } from '../../../hooks/useProducts'
import { productService } from '../../../services/productService'
import { API_BASE_URL } from '../../../app/runtime'

export default function Login() {
  const [formData, setFormData] = useState({ usuario: '', password: '' })
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { success } = useNotification()

  useEffect(() => {
    document.title = 'Iniciar sesión · BRAKSY'
    const controller = new AbortController()
    fetch(`${API_BASE_URL}/auth/ping`, { signal: controller.signal }).catch(() => {})
    return () => controller.abort()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      const user = await login(formData, { rememberMe })
      queryClient.prefetchQuery({ queryKey: productKeys.list({}), queryFn: productService.getAllProducts })
      success('Sesión iniciada. Bienvenido a BRAKSY.')
      navigate(isAdmin(user.role) ? '/admin/productos' : '/vendedor/productos', { replace: true })
    } catch (err) {
      setError(
        err.status === 401
          ? 'El usuario o la contraseña no son correctos. Revisa tus datos e inténtalo de nuevo.'
          : err.message || 'No se pudo iniciar sesión. Comprueba la conexión con el servidor.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthShell>
      <div className='braksy-auth-intro'>
        <h1>Inicia sesión en BRAKSY</h1>
        <p>Gestiona el catálogo de repuestos de tu taller.</p>
      </div>

      {error && (
        <p role='alert' className='braksy-auth-alert'>
          {error}
        </p>
      )}

      <form className='braksy-auth-form' onSubmit={handleSubmit} noValidate>
        <div className='braksy-field'>
          <label htmlFor='usuario'>Usuario<span aria-hidden='true'>*</span></label>
          <div className='braksy-input'>
            <UserRound size={16} aria-hidden='true' />
            <input
              id='usuario'
              name='usuario'
              type='text'
              autoComplete='username'
              placeholder='Ingresa tu usuario'
              required
              value={formData.usuario}
              onChange={e => setFormData({ ...formData, usuario: e.target.value })}
              disabled={isLoading}
            />
          </div>
        </div>

        <div className='braksy-field'>
          <label htmlFor='password'>Contraseña<span aria-hidden='true'>*</span></label>
          <div className='braksy-input'>
            <LockKeyhole size={16} aria-hidden='true' />
            <input
              id='password'
              name='password'
              type={showPassword ? 'text' : 'password'}
              autoComplete='current-password'
              placeholder='••••••••••••'
              required
              value={formData.password}
              onChange={e => setFormData({ ...formData, password: e.target.value })}
              disabled={isLoading}
            />
            <button
              type='button'
              className='braksy-input-eye'
              onClick={() => setShowPassword(prev => !prev)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {showPassword ? <EyeOffIcon size={16} aria-hidden='true' /> : <EyeIcon size={16} aria-hidden='true' />}
            </button>
          </div>
        </div>

        <div className='braksy-auth-options'>
          <label className='braksy-auth-remember' htmlFor='remember-session'>
            <input
              id='remember-session'
              name='rememberMe'
              type='checkbox'
              checked={rememberMe}
              onChange={e => setRememberMe(e.target.checked)}
              disabled={isLoading}
            />
            <span>Mantener mi sesión</span>
          </label>
          <Link to='/admin/forgot-password'>¿Olvidaste tu contraseña?</Link>
        </div>

        <button className='braksy-auth-submit' type='submit' disabled={isLoading}>
          {isLoading && <LoaderCircleIcon size={16} className='animate-spin' aria-hidden='true' />}
          <span>{isLoading ? 'Iniciando sesión…' : 'Iniciar sesión'}</span>
        </button>
      </form>

      <p className='braksy-auth-alt'>
        ¿Solo quieres ver los repuestos?{' '}
        <Link to='/repuestos' target='_blank' rel='noopener noreferrer'>
          Ir al catálogo público
        </Link>
      </p>
    </AuthShell>
  )
}
