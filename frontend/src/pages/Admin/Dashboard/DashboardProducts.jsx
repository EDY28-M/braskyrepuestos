import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, Clock3, Package, Search } from 'lucide-react';
import { useRecentProducts } from '../../../hooks/useProducts';
import { usePermissions } from '../../../hooks/usePermissions';
import { PERMISSIONS } from '../../../utils/permissions';
import { resolveMediaUrl } from '../../../utils/mediaUrl';
import { publicationState } from '../../../features/catalogSummary';
import { Badge } from '../../../components/ui/badge.tsx';
import { Button } from '../../../components/ui/button.tsx';
import { Card, CardContent, CardHeader } from '../../../components/ui/card.tsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table.tsx';

const formatter = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Lima' });
const dateLabel = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? formatter.format(date) : '—';
};
const stateLabels = { published: 'Publicado', unpublished: 'Sin publicar', drafts: 'Sin imagen' };

function ProductImage({ product }) {
  const [failed, setFailed] = useState(false);
  const source = product.imagenPrincipal || product.imagen2 || product.imagen3 || product.imagen4;
  return (
    <span className='bg-muted/60 flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md'>
      {source && !failed ? <img src={resolveMediaUrl(source)} className='size-full object-contain' alt='' loading='lazy' onError={() => setFailed(true)} /> : <Package className='text-muted-foreground size-5' aria-hidden='true' />}
    </span>
  );
}

export default function DashboardProducts() {
  const [limit, setLimit] = useState(10);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(true);
  const { data: products = [], isLoading, isError, error, refetch } = useRecentProducts(limit);
  const { can } = usePermissions();
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('es');
    return term ? products.filter(product => [product.producto, product.codigo, product.marcaNombre, product.categoryName].some(value => value?.toLocaleLowerCase('es').includes(term))) : products;
  }, [products, query]);

  return (
    <Card className='min-w-0 gap-0 py-0'>
      <CardHeader className='gap-4 border-b py-5'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <Button variant='ghost' className='h-auto min-w-0 justify-start gap-2 p-0 hover:bg-transparent' aria-expanded={expanded} aria-controls='dashboard-recent-products' onClick={() => setExpanded(value => !value)}>
            <Clock3 className='text-muted-foreground size-4' aria-hidden='true' />
            <span className='text-lg font-semibold'>Productos recientes</span>
            <ChevronDown className={`text-muted-foreground size-4 transition-transform ${expanded ? '' : '-rotate-90'}`} aria-hidden='true' />
          </Button>
          <Button variant='outline' size='sm' nativeButton={false} render={<Link to='/admin/productos' />}>
            Ver productos <ArrowUpRight className='size-4' aria-hidden='true' />
          </Button>
        </div>
        {expanded && <div className='flex flex-wrap items-center justify-between gap-3'>
          <label className='relative w-full sm:max-w-64'>
            <span className='sr-only'>Buscar productos recientes</span>
            <Search className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2' aria-hidden='true' />
            <input type='search' value={query} onChange={event => setQuery(event.target.value)} placeholder='Buscar producto o código…' className='border-input bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-ring/50 h-9 w-full rounded-md border py-2 pr-3 pl-9 text-sm outline-none focus-visible:ring-3' />
          </label>
          <label className='text-muted-foreground flex items-center gap-2 text-sm'>
            Mostrar
            <select aria-label='Cantidad de productos recientes' value={limit} onChange={event => setLimit(Number(event.target.value))} className='border-input bg-background text-foreground focus-visible:ring-ring/50 h-9 rounded-md border px-2 text-sm outline-none focus-visible:ring-3'>
              {[10, 25, 50, 100].map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
        </div>}
      </CardHeader>
      {expanded && <CardContent id='dashboard-recent-products' className='p-0'>
        {isLoading ? <p className='text-muted-foreground p-8 text-center text-sm' role='status'>Cargando productos recientes…</p> : isError ? <div className='flex flex-col items-center gap-3 p-8'><p className='text-destructive text-sm' role='alert'>{error?.message || 'No se pudieron cargar los productos recientes.'}</p><Button variant='outline' size='sm' onClick={() => refetch()}>Reintentar</Button></div> : (
          <>
            {filtered.length ? <div className='max-h-100 overflow-y-auto'>
              <Table className='min-w-180'>
                <TableHeader className='bg-muted/35 sticky top-0'>
                  <TableRow className='hover:bg-transparent'>
                    {['Producto', 'Marca', 'Categoría', 'Estado', 'Fecha de creación'].map(label => <TableHead key={label} className='text-muted-foreground h-11 px-6 text-xs font-medium'>{label}</TableHead>)}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map(product => <TableRow key={product.id}>
                    <TableCell className='px-6 py-3'>
                      <div className='flex items-center gap-3'>
                        <ProductImage product={product} />
                        <div className='min-w-0'>
                          {can(PERMISSIONS.PRODUCTOS_EDIT) ? <Link to={`/admin/productos/editar/${product.id}`} className='block max-w-72 truncate font-medium hover:underline' title={product.producto}>{product.producto}</Link> : <span className='block max-w-72 truncate font-medium' title={product.producto}>{product.producto}</span>}
                          <span className='text-muted-foreground mt-1 block text-xs'>{product.codigo || 'Sin código'}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className='text-muted-foreground px-6'>{product.marcaNombre || '—'}</TableCell>
                    <TableCell className='text-muted-foreground px-6'>{product.categoryName || '—'}</TableCell>
                    <TableCell className='px-6'><Badge variant='secondary' className='rounded-md font-normal'>{stateLabels[publicationState(product)]}</Badge></TableCell>
                    <TableCell className='text-muted-foreground px-6 text-xs tabular-nums'>{dateLabel(product.createdAt)}</TableCell>
                  </TableRow>)}
                </TableBody>
              </Table>
            </div> : <p className='text-muted-foreground p-8 text-center text-sm leading-6' role='status'>{query ? 'No hay productos recientes que coincidan con tu búsqueda.' : 'Los nuevos productos aparecerán aquí con su fecha de registro.'}</p>}
            <div className='text-muted-foreground border-t px-6 py-4 text-xs'>{filtered.length.toLocaleString('es-PE')} {filtered.length === 1 ? 'producto reciente' : 'productos recientes'} · fechas en hora de Lima</div>
          </>
        )}
      </CardContent>}
    </Card>
  );
}
