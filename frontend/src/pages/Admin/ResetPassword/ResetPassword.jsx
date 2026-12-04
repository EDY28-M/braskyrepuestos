import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronLeftIcon, CircleCheckIcon, EyeIcon, EyeOffIcon, LoaderCircleIcon } from 'lucide-react'
import AuthCard from '@/components/shared/AuthCard'
import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { authService } from '../../../services/authService'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const [formData, setFormData] = useState({ newPassword: '', confirmPassword: '' })
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => { document.title = 'Nueva contraseña · BRAKSY' }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (formData.newPassword.length < 6) return setError('La contraseña debe tener al menos 6 caracteres')
    if (formData.newPassword !== formData.confirmPassword) return setError('Las contraseñas no coinciden')
    if (!token) return setError('Enlace de recuperación inválido. Solicita uno nuevo.')
    setIsLoading(true)
    try {
      await authService.resetPassword(token, formData.newPassword)
      setSuccess(true)
    } catch (err) {
      setError(err.message || 'No se pudo restablecer la contraseña. Solicita un nuevo enlace.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthCard title='Nueva contraseña' description='Elige una contraseña de al menos seis caracteres para recuperar el acceso a tu cuenta.'>
      {success ? (
        <div role='status' className='space-y-3 rounded-md border border-border bg-muted/50 p-4 text-sm'>
          <CircleCheckIcon aria-hidden='true' className='size-5' />
          <p>Contraseña actualizada correctamente.</p>
          <Link to='/admin/login' className='underline underline-offset-4'>Iniciar sesión</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <FieldGroup className='gap-4'>
            {(!token || error) && <p role='alert' className='text-destructive rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm'>{error || 'El enlace no incluye un token. Solicita un nuevo enlace de recuperación.'}</p>}
            {[
              ['newPassword', 'Nueva contraseña', showPassword, setShowPassword],
              ['confirmPassword', 'Confirmar contraseña', showConfirm, setShowConfirm],
            ].map(([name, label, visible, toggle]) => (
              <Field className='gap-2' key={name}>
                <FieldLabel htmlFor={name} className='leading-5'>{label}<span aria-hidden='true'>*</span></FieldLabel>
                <InputGroup>
                  <InputGroupInput id={name} name={name} autoComplete='new-password' type={visible ? 'text' : 'password'} required minLength={6} placeholder='••••••••••••' value={formData[name]} onChange={event => setFormData({ ...formData, [name]: event.target.value })} disabled={isLoading} />
                  <InputGroupAddon align='inline-end' className='pr-1.5'>
                    <Button type='button' variant='ghost' size='icon' className='text-muted-foreground rounded-l-none hover:bg-transparent' onClick={() => toggle(!visible)} disabled={isLoading} aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`}>
                      {visible ? <EyeOffIcon /> : <EyeIcon />}
                    </Button>
                  </InputGroupAddon>
                </InputGroup>
              </Field>
            ))}
            <Field>
              <Button className='braksy-auth-submit' type='submit' disabled={isLoading || !token}>
                {isLoading && <LoaderCircleIcon aria-hidden='true' className='animate-spin' />}
                {isLoading ? 'Guardando…' : 'Guardar contraseña'}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      )}
      <Button variant='ghost' className='w-full' render={<Link to='/admin/login' />} nativeButton={false}>
        <ChevronLeftIcon aria-hidden='true' className='size-5' />Volver a iniciar sesión
      </Button>
      {!success && <p className='text-muted-foreground text-center text-sm'><Link to='/admin/forgot-password' className='hover:text-foreground underline underline-offset-4'>Solicitar otro enlace</Link></p>}
    </AuthCard>
  )
}
