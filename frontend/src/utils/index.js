// Exportaciones centralizadas de utilidades
// Facilita imports y permite tree shaking

// Formateo
export * from './formatters';

// Identificadores (compatibles con HTTP sin contexto seguro)
export * from './id';

// Permisos
export * from './permissions';

// Imágenes - validación y utilidades
export * from './imageUtils';

// Service Worker
export {
  register,
  unregister,
  updateServiceWorker,
  isOffline,
  addConnectionListener,
  precacheUrls,
} from './serviceWorker';

// Performance
export * from './performance';
