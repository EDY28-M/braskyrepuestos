import AuthShell from '@/components/auth/AuthShell'

/**
 * Marco común de las pantallas de recuperación (olvidé mi contraseña y
 * restablecer contraseña), con el mismo diseño que el login.
 */
export default function AuthCard({ title, description, children }) {
  return (
    <AuthShell>
      <div className='braksy-auth-intro'>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      <div className='space-y-4'>{children}</div>
    </AuthShell>
  )
}
