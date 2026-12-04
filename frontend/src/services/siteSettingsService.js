import api from '../api/axiosConfig'

export const siteSettingsService = {
  get: async () => (await api.get('/site-settings')).data,
  save: async settings => (await api.put('/site-settings', settings)).data,
  upload: async file => {
    const form = new FormData()
    form.append('file', file)
    return (await api.post('/site-settings/images', form)).data.url
  },
}

// Decode before upload and remove camera metadata. Resize oversized images with
// the browser's native encoder; logos keep their alpha channel in WebP.
export async function prepareSiteImage(file) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) throw new Error('Selecciona una imagen PNG, JPG o WebP.')
  if (file.size > 8 * 1024 * 1024) throw new Error('La imagen debe pesar como máximo 8 MB.')
  let bitmap
  try { bitmap = await createImageBitmap(file) } catch { throw new Error('No se pudo leer la imagen. Prueba con otro archivo.') }
  try {
    if (bitmap.width * bitmap.height > 50_000_000) throw new Error('La imagen es demasiado grande. Usa una versión de hasta 50 megapíxeles.')
    const ratio = Math.min(1, 2560 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio))
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio))
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.9))
    if (!blob) throw new Error('No se pudo preparar la imagen.')
    return new File([blob], 'imagen.webp', { type: blob.type })
  } finally { bitmap.close() }
}
