export const DISPLAY_PREFERENCES_KEY = 'brasky:display-preferences';
const VERSION = 1;
export const defaultDisplayPreferences = { sidebarMini: false, compactTables: false, fullWidth: false };
export function readDisplayPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(DISPLAY_PREFERENCES_KEY) || '{}');
    if (saved.layoutVersion !== VERSION) return { ...defaultDisplayPreferences };
    return { sidebarMini: saved.sidebarMini === true, compactTables: saved.compactTables === true, fullWidth: saved.fullWidth === true };
  } catch { return { ...defaultDisplayPreferences }; }
}
export function saveDisplayPreferences(preferences) {
  try { localStorage.setItem(DISPLAY_PREFERENCES_KEY, JSON.stringify({ ...preferences, layoutVersion: VERSION })); } catch { /* Storage is optional. */ }
}
