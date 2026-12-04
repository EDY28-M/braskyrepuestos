import { lazy, Suspense, useMemo } from 'react';
import { ArrowUpRight, CircleCheck, ImageOff, Package, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/badge.tsx';
import { Button } from '../components/ui/button.tsx';
import { Card, CardContent } from '../components/ui/card.tsx';
import { summarizeCatalog } from './catalogSummary';

const CatalogCharts = lazy(() => import('./CatalogCharts'));
const format = (value) => value.toLocaleString('es-PE');

export default function CatalogOverview({ products = [], charts = false }) {
  const summary = useMemo(() => summarizeCatalog(products), [products]);
  const { stats } = summary;
  const metrics = [
    { label: 'Total de productos', value: stats.total, detail: 'Registrados en el catálogo', icon: Package, color: 'var(--primary)', background: 'color-mix(in oklab, var(--primary) 10%, transparent)' },
    { label: 'Publicados', value: stats.published, detail: 'Activos y con imagen', icon: CircleCheck, color: 'var(--chart-2)', background: 'color-mix(in oklab, var(--chart-2) 12%, transparent)' },
    { label: 'Sin imagen', value: stats.drafts, detail: 'Pendientes de completar', icon: ImageOff, color: 'var(--chart-1)', background: 'color-mix(in oklab, var(--chart-1) 12%, transparent)' },
    { label: 'Destacados', value: stats.featured, detail: 'Selección del catálogo', icon: Star, color: 'var(--chart-5)', background: 'color-mix(in oklab, var(--chart-5) 15%, transparent)' },
  ];

  return (
    <div className='flex min-w-0 flex-col gap-6'>
      <section className='grid gap-6 sm:grid-cols-2 xl:grid-cols-4' aria-label='Indicadores del catálogo'>
        {metrics.map(({ label, value, detail, icon: Icon, color, background }) => (
          <Card key={label} className='min-w-0 gap-4'>
            <CardContent className='flex items-start justify-between gap-3'>
              <div className='min-w-0'>
                <p className='text-muted-foreground text-sm'>{label}</p>
                <p className='mt-2 text-2xl font-semibold tracking-tight tabular-nums'>{format(value)}</p>
              </div>
              <span className='flex size-10 shrink-0 items-center justify-center rounded-lg' style={{ color, backgroundColor: background }}>
                <Icon className='size-5' aria-hidden='true' />
              </span>
            </CardContent>
            <CardContent className='flex flex-wrap items-center justify-between gap-2 text-xs'>
              <span className='text-muted-foreground'>{detail}</span>
              <Badge variant='secondary' className='rounded-md tabular-nums'>
                {stats.total ? Math.round(value / stats.total * 100) : 0}%
              </Badge>
            </CardContent>
          </Card>
        ))}
      </section>

      {charts && (
        <Suspense fallback={
          <div className='grid gap-6 lg:grid-cols-3' role='status' aria-label='Cargando gráficas del catálogo'>
            <div className='bg-muted h-96 rounded-xl lg:col-span-2' />
            <div className='bg-muted h-96 rounded-xl' />
          </div>
        }>
          <CatalogCharts summary={summary} products={products} />
        </Suspense>
      )}

      {charts && stats.drafts > 0 && (
        <div className='bg-muted/50 flex flex-wrap items-center gap-3 rounded-xl px-5 py-4'>
          <ImageOff className='text-muted-foreground size-5 shrink-0' aria-hidden='true' />
          <div className='min-w-0 flex-1 text-sm'>
            <p className='font-medium'>{format(stats.drafts)} {stats.drafts === 1 ? 'producto sin imagen' : 'productos sin imagen'}</p>
            <p className='text-muted-foreground mt-0.5'>Completa sus fotos para preparar su publicación.</p>
          </div>
          <Button variant='outline' size='sm' nativeButton={false} render={<Link to='/admin/productos?filter=borradores' />}>
            Revisar productos <ArrowUpRight className='size-4' aria-hidden='true' />
          </Button>
        </div>
      )}
    </div>
  );
}
