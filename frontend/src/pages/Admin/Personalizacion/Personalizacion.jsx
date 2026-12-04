import { useEffect, useId, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, ExternalLink, ImagePlus, LoaderCircle, Plus, Trash2, Upload } from 'lucide-react'
import { Action, Field } from '../../../components/admin/Controls'
import ErrorAlert from '../../../components/common/ErrorAlert'
import AppLoader from '../../../components/system/AppLoader'
import { useNotification } from '../../../context/NotificationContext'
import { siteSettingsService, prepareSiteImage } from '../../../services/siteSettingsService'
import { configuredLogo, pageContentOf, SITE_SETTINGS_REVISION_KEY, validatePageSettings } from '../../../lib/siteContent'
import { resolveMediaUrl } from '../../../utils/mediaUrl'
import { randomId } from '../../../utils/id'
import '../../../styles/page-customization.css'

const SETTINGS_KEY = ['admin-site-settings']
const SECTIONS = [['banners', 'Banners'], ['empresa', 'Empresa'], ['envios', 'Envíos'], ['logo', 'Logo']]
const errorMessage = error => error?.response?.data?.message || error?.message || 'No se pudo guardar. Inténtalo de nuevo.'

function ImageInput({ label, src, onChange, onBusy, onError, logo = false, hint }) {
  const id = useId()
  const [busy, setBusy] = useState(false)
  const upload = async event => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    onBusy(1)
    onError(null)
    try { onChange(await siteSettingsService.upload(await prepareSiteImage(file))) }
    catch (error) { onError(errorMessage(error)) }
    finally { setBusy(false); onBusy(-1) }
  }
  return <div className="site-image-input">
    <span className="site-image-label">{label}</span>
    <div className={`site-image-preview${logo ? ' site-image-preview--logo' : ''}`}>
      {src ? <img src={resolveMediaUrl(src)} alt={`Vista previa: ${label}`} /> : <div className="site-image-empty"><ImagePlus size={26} aria-hidden="true" /><span>Sin imagen</span></div>}
      {busy && <span className="site-image-progress" role="status"><LoaderCircle size={18} className="animate-spin" /> Subiendo imagen…</span>}
    </div>
    <label htmlFor={id} className="site-image-upload"><Upload size={15} aria-hidden="true" />{src ? 'Cambiar imagen' : 'Subir imagen'}<input id={id} type="file" accept="image/png,image/jpeg,image/webp" aria-label={label} disabled={busy} onChange={upload} /></label>
    {hint && <p className="site-field-hint">{hint}</p>}
  </div>
}

function TextField({ label, value, onChange, maxLength = 200, hint }) {
  const id = useId()
  return <Field id={id} label={label} hint={hint}><input id={id} value={value || ''} maxLength={maxLength} onChange={event => onChange(event.target.value)} /></Field>
}

function OrderActions({ noun, index, length, onMove, onDelete }) {
  return <div className="site-order-actions">
    <Action variant="ghost" icon={ArrowUp} aria-label={`Subir ${noun} ${index + 1}`} title="Mover arriba" disabled={index === 0} onClick={() => onMove(index, -1)} />
    <Action variant="ghost" icon={ArrowDown} aria-label={`Bajar ${noun} ${index + 1}`} title="Mover abajo" disabled={index === length - 1} onClick={() => onMove(index, 1)} />
    <Action variant="ghost" icon={Trash2} className="text-destructive" aria-label={`Eliminar ${noun} ${index + 1}`} title="Eliminar" onClick={onDelete} />
  </div>
}

function Editor({ settings, section, setSection, reload }) {
  const queryClient = useQueryClient()
  const notification = useNotification()
  const initial = () => ({ logoUrl: settings.logoUrl || null, expectedUpdatedAt: settings.updatedAt, pageContent: structuredClone(pageContentOf(settings)) })
  const [draft, setDraft] = useState(initial)
  const [baseline] = useState(() => JSON.stringify(initial()))
  const [saving, setSaving] = useState(false)
  const [uploads, setUploads] = useState(0)
  const [error, setError] = useState(null)
  const [conflict, setConflict] = useState(false)
  const dirty = JSON.stringify(draft) !== baseline
  const disabled = saving || uploads > 0
  const content = draft.pageContent
  const onBusy = amount => setUploads(count => Math.max(0, count + amount))
  const updateContent = change => setDraft(value => ({ ...value, pageContent: { ...value.pageContent, ...change } }))
  const patchItem = (key, id, change) => setDraft(value => ({ ...value, pageContent: { ...value.pageContent, [key]: value.pageContent[key].map(item => item.id === id ? { ...item, ...change } : item) } }))
  const reorder = key => (index, direction) => {
    const items = [...content[key]]
    ;[items[index], items[index + direction]] = [items[index + direction], items[index]]
    updateContent({ [key]: items })
  }
  const removeItem = (key, id) => updateContent({ [key]: content[key].filter(item => item.id !== id) })

  useEffect(() => {
    if (!dirty) return
    const warn = event => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const save = async event => {
    event.preventDefault()
    if (disabled || !dirty) return
    const invalid = validatePageSettings(draft)
    if (invalid) { setError(invalid); return }
    setSaving(true)
    setError(null)
    setConflict(false)
    try {
      const result = await siteSettingsService.save(draft)
      queryClient.setQueryData(['public-site-settings'], result)
      try { localStorage.setItem(SITE_SETTINGS_REVISION_KEY, result.updatedAt) } catch { /* Focus/reload also revalidates settings. */ }
      queryClient.setQueryData(SETTINGS_KEY, result)
      notification.success('Página actualizada correctamente.')
    } catch (error) {
      setError(errorMessage(error))
      setConflict(error?.response?.status === 409)
    } finally { setSaving(false) }
  }

  const commonImageProps = { onBusy, onError: setError }
  return <form onSubmit={save} className="site-editor">
    <nav className="site-editor-tabs" aria-label="Apartados de personalización">
      {SECTIONS.map(([id, label]) => <button key={id} type="button" aria-current={section === id ? 'page' : undefined} disabled={disabled} onClick={() => setSection(id)}>{label}{id === 'banners' && <span>{content.banners.length}</span>}</button>)}
    </nav>
    <ErrorAlert error={error} onClose={() => setError(null)} title="Revisa los cambios">{conflict && <Action variant="secondary" onClick={reload}>Recargar ajustes</Action>}</ErrorAlert>
    <fieldset disabled={disabled} className="site-editor-fields">
      {section === 'banners' && <section aria-labelledby="site-banners-title">
        <div className="site-section-heading"><div><h2 id="site-banners-title">Banners de inicio</h2><p>La imagen principal del inicio. Se muestran en el orden de esta lista.</p></div><Action variant="secondary" icon={Plus} disabled={content.banners.length >= 12} onClick={() => updateContent({ banners: [...content.banners, { id: randomId(), imageUrl: '', mobileImageUrl: null, alt: '', buttonText: 'Ver catálogo', link: '/repuestos', layout: 'default' }] })}>Agregar banner</Action></div>
        <p className="site-field-hint">Hasta 12 banners. PNG, JPG o WebP de hasta 8 MB. Recomendado: 1600 × 900 px.</p>
        {content.banners.length === 0 && <div className="site-editor-empty"><ImagePlus size={28} aria-hidden="true" /><p>No hay banners. Agrega uno para mostrar el carrusel de inicio.</p></div>}
        <ol className="site-editor-list">
          {content.banners.map((banner, index) => <li key={banner.id} className="site-banner-editor" aria-label={`Banner ${index + 1}`}>
            <div className="site-item-heading"><h3>Banner {index + 1}</h3><OrderActions noun="banner" index={index} length={content.banners.length} onMove={reorder('banners')} onDelete={() => removeItem('banners', banner.id)} /></div>
            <div className="site-banner-grid">
              <ImageInput {...commonImageProps} label={`Imagen principal del banner ${index + 1}`} src={banner.imageUrl} onChange={imageUrl => patchItem('banners', banner.id, { imageUrl, mobileImageUrl: null })} />
              <div className="site-banner-fields">
                <TextField label={`Descripción del banner ${index + 1}`} value={banner.alt} onChange={alt => patchItem('banners', banner.id, { alt })} hint="Describe lo que aparece en la imagen." />
                <div className="site-field-pair"><TextField label={`Texto del botón ${index + 1}`} maxLength={60} value={banner.buttonText} onChange={buttonText => patchItem('banners', banner.id, { buttonText })} /><TextField label={`Destino del banner ${index + 1}`} maxLength={300} value={banner.link} onChange={link => patchItem('banners', banner.id, { link })} hint="/repuestos, /#envios o /#contacto" /></div>
                <details className="site-mobile-image"><summary>Imagen para móvil <span>Opcional</span></summary><ImageInput {...commonImageProps} label={`Imagen móvil del banner ${index + 1}`} src={banner.mobileImageUrl || banner.imageUrl} onChange={mobileImageUrl => patchItem('banners', banner.id, { mobileImageUrl })} hint="Si no subes otra imagen, se utiliza la principal. Recomendado: 800 × 1000 px." />{banner.mobileImageUrl && <Action variant="ghost" onClick={() => patchItem('banners', banner.id, { mobileImageUrl: null })}>Usar imagen principal en móvil</Action>}</details>
              </div>
            </div>
          </li>)}
        </ol>
      </section>}

      {section === 'empresa' && <section aria-labelledby="site-company-title">
        <div className="site-section-heading"><div><h2 id="site-company-title">Imágenes de la empresa</h2><p>La galería de «Un almacén que conoce tu repuesto».</p></div><Action variant="secondary" icon={Plus} disabled={content.companyPhotos.length >= 6} onClick={() => updateContent({ companyPhotos: [...content.companyPhotos, { id: randomId(), imageUrl: '', alt: '', caption: '' }] })}>Agregar imagen</Action></div>
        <p className="site-field-hint">Hasta 6 imágenes. Recomendado: 1200 × 900 px.</p>
        {content.companyPhotos.length === 0 && <div className="site-editor-empty"><ImagePlus size={28} aria-hidden="true" /><p>La galería no tiene imágenes.</p></div>}
        <ol className="site-company-editors">
          {content.companyPhotos.map((photo, index) => <li key={photo.id} aria-label={`Imagen de empresa ${index + 1}`}><div className="site-item-heading"><h3>Imagen {index + 1}</h3><OrderActions noun="imagen de empresa" index={index} length={content.companyPhotos.length} onMove={reorder('companyPhotos')} onDelete={() => removeItem('companyPhotos', photo.id)} /></div><ImageInput {...commonImageProps} label={`Imagen de empresa ${index + 1}`} src={photo.imageUrl} onChange={imageUrl => patchItem('companyPhotos', photo.id, { imageUrl })} /><TextField label={`Descripción de empresa ${index + 1}`} value={photo.alt} onChange={alt => patchItem('companyPhotos', photo.id, { alt })} /><TextField label={`Pie de imagen ${index + 1}`} maxLength={180} value={photo.caption} onChange={caption => patchItem('companyPhotos', photo.id, { caption })} /></li>)}
        </ol>
      </section>}

      {section === 'envios' && <section aria-labelledby="site-shipping-title">
        <div className="site-section-heading"><div><h2 id="site-shipping-title">Imagen de envíos</h2><p>La imagen que acompaña la información de envíos a provincias.</p></div>{content.shippingImage && <Action variant="ghost" icon={Trash2} className="text-destructive" onClick={() => updateContent({ shippingImage: null })}>Quitar imagen</Action>}</div>
        {content.shippingImage ? <div className="site-single-image"><ImageInput {...commonImageProps} label="Imagen de envíos" src={content.shippingImage.imageUrl} onChange={imageUrl => updateContent({ shippingImage: { ...content.shippingImage, imageUrl } })} hint="Se muestra grande y completa en Inicio. Recomendado: 1200 × 800 px. PNG, JPG o WebP, hasta 8 MB." /><div className="site-single-fields"><TextField label="Descripción de envíos" value={content.shippingImage.alt} onChange={alt => updateContent({ shippingImage: { ...content.shippingImage, alt } })} /></div></div> : <div className="site-editor-empty"><ImagePlus size={28} aria-hidden="true" /><p>La sección de envíos se mostrará solo con su texto.</p><Action variant="secondary" icon={Plus} onClick={() => updateContent({ shippingImage: { id: randomId(), imageUrl: '', alt: 'Envíos a provincias', caption: '' } })}>Agregar imagen de envíos</Action></div>}
      </section>}

      {section === 'logo' && <section aria-labelledby="site-logo-title">
        <div className="site-section-heading"><div><h2 id="site-logo-title">Logo de la página</h2><p>Se utiliza en la cabecera, el menú móvil y el pie de página.</p></div></div>
        <div className="site-single-image"><ImageInput {...commonImageProps} label="Logo de la página" logo src={configuredLogo(draft.logoUrl) || '/brand/braksy-blanco-compact.png'} onChange={logoUrl => setDraft(value => ({ ...value, logoUrl }))} hint="Usa PNG o WebP con fondo transparente. Recomendado: al menos 400 px de ancho." /><div className="site-single-fields"><p className="site-field-hint">El logo se muestra sobre el fondo azul de la página.</p>{configuredLogo(draft.logoUrl) && <Action variant="secondary" onClick={() => setDraft(value => ({ ...value, logoUrl: null }))}>Restaurar logo original</Action>}</div></div>
      </section>}
    </fieldset>
    <footer className="site-editor-save"><span role="status">{uploads > 0 ? 'Subiendo imagen…' : dirty ? 'Tienes cambios sin publicar' : 'Sin cambios pendientes'}</span><div><Action variant="secondary" disabled={!dirty || disabled} onClick={() => { setDraft(initial()); setError(null); setConflict(false) }}>Descartar cambios</Action><Action type="submit" disabled={!dirty || disabled} icon={saving ? LoaderCircle : undefined}>{saving ? 'Guardando…' : 'Guardar cambios'}</Action></div></footer>
  </form>
}

export default function Personalizacion() {
  const [section, setSection] = useState('banners')
  const query = useQuery({ queryKey: SETTINGS_KEY, queryFn: siteSettingsService.get, staleTime: Infinity, refetchOnMount: 'always', refetchOnWindowFocus: false, retry: 1 })
  return <div className="page-customization"><header className="site-editor-heading"><div><h1>Personalización de página</h1><p>Actualiza las imágenes de tu página y publica los cambios cuando estén listos.</p></div><Action to="/" target="_blank" rel="noopener noreferrer" variant="secondary" icon={ExternalLink}>Ver página</Action></header>{query.isPending ? <AppLoader label="Cargando personalización…" /> : query.isError ? <ErrorAlert error={errorMessage(query.error)}><Action variant="secondary" onClick={() => query.refetch()}>Volver a intentar</Action></ErrorAlert> : <Editor key={query.data.updatedAt} settings={query.data} section={section} setSection={setSection} reload={() => query.refetch()} />}</div>
}
