import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock3, ChevronDown, Package } from 'lucide-react';
import { useRecentProducts } from '../../hooks/useProducts';
import { usePermissions } from '../../hooks/usePermissions';
import { PERMISSIONS } from '../../utils/permissions';
import { EmptyState } from '../system/Primitives';
import AppLoader from '../system/AppLoader';

const LIMIT_OPTIONS = [10, 25, 50, 100];
const formatter = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Lima' });
export default function RecentProductsPanel({ defaultExpanded = false }) {
  const [limit, setLimit] = useState(10);
  const [collapsed, setCollapsed] = useState(!defaultExpanded);
  const { data: products = [], isLoading, isError, error } = useRecentProducts(limit);
  const { can } = usePermissions();
  function date(value) {try {return formatter.format(new Date(value));} catch {return '—';}}
  return <section className="recent-panel"><div className="recent-header"><button aria-expanded={!collapsed} aria-controls="recent-products-content" onClick={() => setCollapsed(!collapsed)}><Clock3 size={16} /><span>Productos recientes</span><small>{products.length} registros</small><ChevronDown size={16} style={{ transform: collapsed ? 'rotate(-90deg)' : undefined }} /></button>{!collapsed && <select aria-label="Cantidad de productos recientes" value={limit} onChange={(e) => setLimit(Number(e.target.value))}>{LIMIT_OPTIONS.map((n) => <option value={n} key={n}>{n} registros</option>)}</select>}</div>{!collapsed && <div id="recent-products-content" className="overflow-x-auto" style={{ maxHeight: 360 }}>{isLoading ? <AppLoader variant="inline" label="Cargando información…" /> : isError ? <div className="auth-error" role="alert">{error?.message || 'No se pudieron cargar los productos recientes'}</div> : products.length ? <table><thead><tr><th scope="col">Producto</th><th scope="col">Marca</th><th scope="col">Categoría</th><th scope="col">Fecha de creación</th></tr></thead><tbody>{products.map((p) => <tr key={p.id}><td><div className="product-link"><span className="product-thumbnail"><Package size={16} /></span><span>{can(PERMISSIONS.PRODUCTOS_EDIT) ? <Link to={`/admin/productos/editar/${p.id}`}>{p.producto}</Link> : p.producto}<small>{p.codigo}</small></span></div></td><td>{p.marcaNombre || '—'}</td><td><span className="status-badge">{p.categoryName || '—'}</span></td><td className="recent-date">{date(p.createdAt)}</td></tr>)}</tbody></table> : <EmptyState title="Aún no hay productos recientes" description="Los nuevos productos aparecerán aquí con su fecha de registro." />}</div>}</section>;
}
