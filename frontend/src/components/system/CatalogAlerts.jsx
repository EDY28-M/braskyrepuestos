import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, ChevronRight, ImageOff, Globe2 } from 'lucide-react';
import { useProducts } from '../../hooks/useProducts';
import { summarizeCatalog } from '../../features/catalogSummary';

export default function CatalogAlerts({ seller }) {
  const { data: products = [], isLoading, isError, refetch } = useProducts();
  const [open, setOpen] = useState(false);
  const root = useRef(null), trigger = useRef(null);
  const { stats } = summarizeCatalog(products);
  const prefix = seller ? '/vendedor' : '/admin';
  const pending = stats.drafts + stats.unpublished;
  useEffect(() => {
    if (!open) return;
    function outside(event) { if (!root.current?.contains(event.target)) setOpen(false); }
    function keyboard(event) { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); } }
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', keyboard);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', keyboard); };
  }, [open]);
  return <div className="catalog-alerts" ref={root}>
    <button type="button" ref={trigger} className="catalog-alerts-trigger" aria-label="Abrir avisos del catálogo" aria-expanded={open} aria-controls={open ? 'catalog-alerts-panel' : undefined} onClick={() => setOpen(!open)}><Bell size={19} aria-hidden="true" />{!isLoading && !isError && pending > 0 && <i className="catalog-alert-dot" aria-hidden="true" />}</button>
    {open && <section className="catalog-alerts-panel" id="catalog-alerts-panel" aria-label="Avisos del catálogo">
      <header><strong>Pendientes del catálogo</strong><span>{!isLoading && !isError ? pending : '—'}</span></header>
      {isLoading ? <p className="search-state" role="status">Cargando avisos…</p> : isError ? <div className="search-state">No se pudieron cargar los avisos. <button type="button" onClick={() => refetch()}>Reintentar</button></div> : <>
        {stats.drafts > 0 && <Link to={`${prefix}/productos?filter=borradores&page=1`} onClick={() => setOpen(false)}><ImageOff size={18} /><span><strong>{stats.drafts} {stats.drafts === 1 ? 'producto sin imagen' : 'productos sin imagen'}</strong><small>Completar las fotos</small></span><ChevronRight size={15} /></Link>}
        {stats.unpublished > 0 && <Link to={`${prefix}/productos?filter=publicar&page=1`} onClick={() => setOpen(false)}><Globe2 size={18} /><span><strong>{stats.unpublished} {stats.unpublished === 1 ? 'producto sin publicar' : 'productos sin publicar'}</strong><small>Revisar publicación</small></span><ChevronRight size={15} /></Link>}
        {!pending && <p className="search-state">Todos los productos tienen imagen y están publicados.</p>}
      </>}
    </section>}
  </div>;
}
