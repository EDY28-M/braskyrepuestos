// `npm run demo` lo activa por modo; el build de producción con API de demostración
// (VITE_DEMO_MODE=1, ver scripts/deploy-production.sh) activa la misma experiencia.
export const IS_DEMO = import.meta.env.MODE === 'demo' || import.meta.env.VITE_DEMO_MODE === '1';
export const API_BASE_URL = IS_DEMO ? '/api' : (import.meta.env.VITE_API_BASE_URL || '/api');
export const TOKEN_KEY = IS_DEMO ? 'brasky:demo:token' : 'brasky:token';
