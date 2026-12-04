import { usePublicSiteSettings } from '../../hooks/usePublicSiteSettings'
import { configuredLogo } from '../../lib/siteContent'
import { resolveMediaUrl } from '../../utils/mediaUrl'

export default function PublicLogo({ footer = false }) {
  const { logoUrl } = usePublicSiteSettings()
  const fallback = footer ? '/brand/braksy-blanco.png' : '/brand/braksy-blanco-compact.png'
  const src = resolveMediaUrl(configuredLogo(logoUrl)) || fallback
  return <img key={src} src={src} alt="BRAKSY Repuestos" onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = fallback }} />
}
