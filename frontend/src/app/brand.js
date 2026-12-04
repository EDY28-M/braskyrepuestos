export const BRAND = {
  phone: (import.meta.env.VITE_CONTACT_PHONE || '').replace(/\D/g, ''),
  email: import.meta.env.VITE_CONTACT_EMAIL || '',
  address: import.meta.env.VITE_CONTACT_ADDRESS || 'Av. Nicolás Ayllón 4331, Ate, Lima',
  mapUrl: import.meta.env.VITE_CONTACT_MAP_URL || '',
  mapEmbedUrl: import.meta.env.VITE_CONTACT_MAP_EMBED_URL || '',
};
export function contactNotConfigured() {
  window.dispatchEvent(new CustomEvent('brasky:contact-unconfigured'));
}
export function openWhatsAppUrl(url) {
  if (!BRAND.phone) return contactNotConfigured();
  window.open(url, '_blank', 'noopener,noreferrer');
}
