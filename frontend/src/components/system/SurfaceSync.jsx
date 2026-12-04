import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { applySurface } from '../../theme/surface';

/**
 * Mantiene el fondo base del documento alineado con la ruta activa.
 *
 * Se ejecuta en `useLayoutEffect` para que ocurra antes de que el navegador
 * pinte la navegación, evitando que al pasar del catálogo oscuro al panel claro
 * (o al revés) se vea un frame con el fondo equivocado. En la carga inicial no
 * hace falta esperar a React: `index.html` ya aplicó la superficie.
 */
export default function SurfaceSync() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    applySurface(pathname);
  }, [pathname]);

  return null;
}
