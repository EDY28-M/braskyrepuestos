import { Link } from 'react-router-dom'
import PublicShell from '../../components/public/PublicShell.jsx'
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js'
import { NOINDEX } from '../../lib/publicSeo.js'

export default function PublicNotFound() {
  useDocumentMeta({ title: 'Página no encontrada | BRAKSY Repuestos', description: 'La página solicitada no está disponible. Consulta el catálogo de repuestos de BRAKSY en Lima.', robots: NOINDEX })
  return <PublicShell><section className="pf-container pf-catalog__empty"><h1>Página no encontrada</h1><p>La página o el repuesto solicitado no está disponible. Puedes buscar otra pieza en el catálogo o consultar por WhatsApp.</p><Link className="pf-btn pf-btn--blue" to="/repuestos">Ver catálogo de repuestos</Link></section></PublicShell>
}
