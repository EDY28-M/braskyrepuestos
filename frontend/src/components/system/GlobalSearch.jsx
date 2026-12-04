import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronRight, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useProducts } from '../../hooks/useProducts';
import { initials, searchAdmin } from '../../features/adminSearch';

export default function GlobalSearch() {
  const { user } = useAuth();
  const { data: products = [], isLoading, isError, refetch } = useProducts();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef(null), input = useRef(null);
  const id = useId(), navigate = useNavigate();
  const { items, total, productsTotal } = useMemo(() => searchAdmin({ query, role: user?.role, products }), [query, user?.role, products]);
  const shown = open && !!query.trim();
  const selected = Math.min(active, items.length - 1);
  const prefix = user?.role === 'Vendedor' ? '/vendedor' : '/admin';
  useEffect(() => {
    function outside(event) { if (!root.current?.contains(event.target)) setOpen(false); }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);
  useEffect(() => {
    if (shown && selected >= 0) root.current?.querySelector(`[data-result-index="${selected}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [shown, selected]);
  function go(href) {
    setOpen(false);
    setQuery('');
    navigate(href);
  }
  function keyboard(event) {
    if (event.key === 'Escape') { setOpen(false); return; }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault(); setOpen(true);
      if (items.length) setActive(index => (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length);
    }
    if (event.key === 'Enter' && query.trim()) {
      event.preventDefault();
      if (items[selected]) go(items[selected].href);
    }
  }
  return (
    <div className="global-search" ref={root} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <div className="global-search-field">
        <Search size={16} aria-hidden="true" />
        <input ref={input} role="combobox" aria-label="Buscar módulos, nombre o código" aria-autocomplete="list" aria-expanded={shown} aria-controls={shown ? `${id}-results` : undefined} aria-activedescendant={shown && selected >= 0 ? `${id}-result-${selected}` : undefined} placeholder="Buscar módulos, nombre o código…" value={query} onFocus={() => setOpen(true)} onChange={event => { setQuery(event.target.value); setActive(0); setOpen(true); }} onKeyDown={keyboard} autoComplete="off" spellCheck={false} />
        {query && <button type="button" className="search-clear" aria-label="Limpiar búsqueda global" onClick={() => { setQuery(''); input.current?.focus(); }}><X size={14} /></button>}
      </div>
      {shown && (
        <div className="global-search-panel">
          <div className="global-search-heading"><span>Resultados</span><span>{total}</span></div>
          <div id={`${id}-results`} role="listbox" aria-label="Resultados de búsqueda" aria-busy={isLoading} className="global-search-results">
            {items.map((item, index) => (
              <button type="button" role="option" aria-selected={index === selected} id={`${id}-result-${index}`} data-result-index={index} tabIndex={-1} key={item.id} className="global-search-result" onMouseDown={event => event.preventDefault()} onMouseEnter={() => setActive(index)} onClick={() => go(item.href)}>
                <span className="search-result-initials" aria-hidden="true">{initials(item.name)}</span>
                <span className="search-result-copy"><strong>{item.name}</strong><small>{item.note}</small></span>
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
          {isLoading && <p className="search-state" role="status">Buscando en el catálogo…</p>}
          {!items.length && !isLoading && !isError && <p className="search-state" role="status">No hay coincidencias. Prueba otro nombre o código.</p>}
          {isError && <div className="search-state" role="status">No se pudo cargar el catálogo. <button type="button" onClick={() => refetch()}>Reintentar</button></div>}
          {productsTotal > 0 && <button type="button" className="search-all-results" onClick={() => go(`${prefix}/productos?${new URLSearchParams({ search: query.trim(), page: '1' })}`)}>Ver {productsTotal === 1 ? 'el producto encontrado' : `los ${productsTotal} productos encontrados`}<ChevronRight size={14} /></button>}
        </div>
      )}
    </div>
  );
}
