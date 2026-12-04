import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeftIcon, CircleCheckIcon, LoaderCircleIcon } from 'lucide-react'
import AuthCard from '@/components/shared/AuthCard'
import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { authService } from '../../../services/authService'
import { IS_DEMO } from '../../../app/runtime'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [demoLink, setDemoLink] = useState('')

  useEffect(() => { document.title = 'Recuperar acceso · BRAKSY' }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      await authService.forgotPassword(email)
      setSent(true)
      if (IS_DEMO) {
        const response = await fetch(`/api/demo/mail?email=${encodeURIComponent(email)}`)
        if (response.ok) setDemoLink((await response.json()).resetUrl || '')
      }
    } catch (err) {
      setError(err.message || 'No se pudo enviar la solicitud. Inténtalo de nuevo.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthCard title='Recupera tu acceso' description='Ingresa tu correo y te enviaremos instrucciones para restablecer tu contraseña.'>
      {sent ? (
        <div role='status' className='space-y-3 rounded-md border border-border bg-muted/50 p-4 text-sm'>
          <CircleCheckIcon aria-hidden='true' className='size-5' />
          <p>Si existe una cuenta con este correo, recibirás las instrucciones para restablecer tu contraseña.</p>
          {IS_DEMO && <p className='text-muted-foreground'>Modo local: no se envían correos.{demoLink && <><br /><Link className='text-foreground underline underline-offset-4' to={demoLink}>Abrir enlace del buzón demo</Link></>}</p>}
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <FieldGroup className='gap-4'>
            {error && <p role='alert' className='text-destructive rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm'>{error}</p>}
            <Field className='gap-2'>
              <FieldLabel htmlFor='email' className='leading-5'>Correo electrónico<span aria-hidden='true'>*</span></FieldLabel>
              <Input id='email' name='email' type='email' autoComplete='email' required placeholder='tu@correo.com' value={email} onChange={event => setEmail(event.target.value)} aria-label='Correo electrónico' disabled={isLoading} />
            </Field>
            <Field>
              <Button className='braksy-auth-submit' type='submit' disabled={isLoading}>
                {isLoading && <LoaderCircleIcon className='animate-spin' aria-hidden='true' />}
                {isLoading ? 'Enviando…' : 'Enviar instrucciones'}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      )}
      <Button variant='ghost' className='group w-full' render={<Link to='/admin/login' />} nativeButton={false}>
        <ChevronLeftIcon aria-hidden='true' className='size-5' />Volver a iniciar sesión
      </Button>
    </AuthCard>
  )
}
