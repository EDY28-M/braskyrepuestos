export const LIGHT_SURFACE = 'light';
export const DARK_SURFACE = 'dark';
export const LIGHT_SURFACE_BACKGROUND = '#FFFFFF';
export const DARK_SURFACE_BACKGROUND = '#0C0E12';

export function isAdminSurface(pathname = '/', hostname = '') {
  return hostname.startsWith('admin.') || /^\/(admin|vendedor|login)(\/|$)/.test(pathname);
}

export function resolveSurface(pathname = '/', hostname = '') {
  return isAdminSurface(pathname, hostname) ? LIGHT_SURFACE : DARK_SURFACE;
}

export function readAdminTheme() {
  try {
    const stored = localStorage.getItem('brasky:theme');
    return ['light', 'dark', 'system'].includes(stored) ? stored : 'light';
  } catch {
    return 'light';
  }
}

export function applySurface(pathname = window.location.pathname, hostname = window.location.hostname) {
  const admin = isAdminSurface(pathname, hostname);
  const theme = readAdminTheme();
  const dark = admin && (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches));
  const root = document.documentElement;
  root.toggleAttribute('data-admincn', admin);
  document.body.classList.toggle('brasky-admin', admin);
  root.classList.toggle('dark', dark);
  // La página pública es clara; el hero y los bloques azules son secciones,
  // no la superficie del documento. El panel conserva su tema claro/oscuro.
  const surface = admin && dark ? DARK_SURFACE : LIGHT_SURFACE;
  const background = admin && dark ? '#171717' : LIGHT_SURFACE_BACKGROUND;
  root.setAttribute('data-surface', surface);
  root.style.colorScheme = surface;
  root.style.backgroundColor = background;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = background;
  return surface;
}
