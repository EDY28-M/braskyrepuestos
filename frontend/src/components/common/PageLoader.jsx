import AppLoader from '../system/AppLoader';

/**
 * Carga de datos de una página (listados, detalle, personalización).
 * Antes era un skeleton oscuro; ahora usa el mismo loader blanco con
 * animación que el resto de la aplicación.
 */
export default function PageLoader() {
  return <AppLoader variant="content" label="Cargando información…" />;
}
