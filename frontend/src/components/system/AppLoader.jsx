/**
 * Loader único de la aplicación.
 *
 * Mismo lenguaje visual que el splash de arranque definido en index.html
 * (fondo de la superficie + anillo giratorio + etiqueta), de modo que el
 * destello, la restauración de sesión, la carga de chunks y la carga de
 * datos de una página se ven exactamente igual: blanco con animación en
 * login/admin/vendedor y oscuro en el catálogo público.
 *
 * variant="page"     -> capa fija a pantalla completa (fallback de Suspense)
 * variant="content"  -> bloque centrado dentro del contenido de la página
 */
export default function AppLoader({ label = 'Cargando…', variant = 'page' }) {
  return (
    <div
      className={`app-loader app-loader-${variant === 'inline' ? 'inline' : variant === 'content' ? 'content' : 'page'}`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <span className="app-loader-spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}
