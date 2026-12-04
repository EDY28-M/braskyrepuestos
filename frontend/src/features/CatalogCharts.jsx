import { useId, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, ChartColumn, Package } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Label, LabelList, Pie, PieChart, Text, XAxis, YAxis } from 'recharts';
import { Button } from '../components/ui/button.tsx';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card.tsx';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '../components/ui/chart.tsx';

const format = (value) => value.toLocaleString('es-PE');
const percent = (value, total) => total ? Math.round(value / total * 100) : 0;
const SERIES = [
  { key: 'published', label: 'Publicados', color: 'var(--primary)' },
  { key: 'unpublished', label: 'Sin publicar', color: 'color-mix(in oklab, var(--primary) 55%, var(--background))' },
  { key: 'drafts', label: 'Sin imagen', color: 'color-mix(in oklab, var(--primary) 20%, var(--background))' },
];
const publicationConfig = Object.fromEntries(SERIES.map(({ key, label, color }) => [key, { label, color }]));
const categoryConfig = { total: { label: 'Productos', color: 'var(--chart-2)' } };
const registrationConfig = { count: { label: 'Productos registrados', color: 'var(--chart-2)' } };
const monthFormatter = new Intl.DateTimeFormat('es-PE', { month: 'short', timeZone: 'UTC' });
const limaMonthFormatter = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', timeZone: 'America/Lima' });

function monthKey(date) {
  const parts = limaMonthFormatter.formatToParts(date);
  return `${parts.find(part => part.type === 'year').value}-${parts.find(part => part.type === 'month').value}`;
}

function recentRegistrationData(products) {
  const current = monthKey(new Date());
  const [year, month] = current.split('-').map(Number);
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 6 + index, 15));
    return { key: date.toISOString().slice(0, 7), month: monthFormatter.format(date).replace('.', ''), count: 0 };
  });
  const byMonth = new Map(months.map(item => [item.key, item]));
  for (const product of products) {
    if (!product.createdAt) continue;
    const date = new Date(product.createdAt);
    if (!Number.isFinite(date.getTime())) continue;
    const item = byMonth.get(monthKey(date));
    if (item) item.count++;
  }
  return months;
}

function EmptyChart({ title, description }) {
  return (
    <div className='text-muted-foreground flex min-h-64 flex-col items-center justify-center gap-3 px-6 text-center'>
      <ChartColumn className='size-8' aria-hidden='true' />
      <p className='text-foreground text-sm font-medium'>{title}</p>
      <p className='max-w-72 text-sm'>{description}</p>
    </div>
  );
}

function CategoryTick({ x, y, payload }) {
  return <g>
    <Text className='hidden sm:block' x={x} y={y + 8} width={82} textAnchor='middle' verticalAnchor='start' fill='var(--muted-foreground)' fontSize={11} maxLines={2}>{payload.value}</Text>
    <Text className='sm:hidden' x={x} y={y + 9} width={50} angle={-35} textAnchor='end' verticalAnchor='start' fill='var(--muted-foreground)' fontSize={10} maxLines={2}>{payload.value}</Text>
  </g>;
}

function DetailsLink({ to, label }) {
  return (
    <Button variant='ghost' size='icon-sm' nativeButton={false} aria-label={label} render={<Link to={to} />}>
      <ArrowUpRight className='size-4' aria-hidden='true' />
    </Button>
  );
}

export default function CatalogCharts({ summary: { stats, categories, chartCategories }, products = [] }) {
  const gradientId = `registrations-${useId().replace(/:/g, '')}`;
  const registrationData = useMemo(() => recentRegistrationData(products), [products]);
  const registrationTotal = registrationData.reduce((total, item) => total + item.count, 0);
  const states = SERIES.map(({ key, ...series }) => ({ key, ...series, count: stats[key], fill: `var(--color-${key})` }));
  const activeStates = states.filter(state => state.count > 0);

  return (
    <div className='flex min-w-0 flex-col gap-6'>
      <div className='grid min-w-0 gap-6 lg:grid-cols-3'>
        <Card className='min-w-0 lg:col-span-2'>
          <CardHeader>
            <CardTitle className='text-lg font-semibold'>Productos por categoría</CardTitle>
            <CardDescription>Distribución de los repuestos del catálogo</CardDescription>
            <CardAction><DetailsLink to='/admin/categorias' label='Ver categorías' /></CardAction>
          </CardHeader>
          <CardContent className='min-w-0'>
            {stats.total ? (
              <>
                <div className='mb-5 flex flex-wrap items-end gap-x-3 gap-y-1'>
                  <span className='text-3xl font-semibold tracking-tight tabular-nums'>{format(stats.total)}</span>
                  <span className='text-muted-foreground pb-1 text-sm'>repuestos en {format(categories.length)} {categories.length === 1 ? 'categoría' : 'categorías'}</span>
                </div>
                <div className='overflow-x-auto pb-1'>
                  <ChartContainer config={categoryConfig} className='h-72 w-full min-w-0 aspect-auto' role='group' aria-label='Productos por categoría. Los valores completos están en Ver datos por categoría.'>
                    <BarChart data={chartCategories} margin={{ top: 24, right: 6, bottom: 8, left: 0 }} barCategoryGap='36%' accessibilityLayer>
                      <XAxis dataKey='name' tickLine={false} axisLine={false} tick={<CategoryTick />} interval={0} height={68} />
                      <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                      <Bar dataKey='total' fill='var(--color-total)' radius={[7, 7, 0, 0]} maxBarSize={42} isAnimationActive={false}>
                        {chartCategories.map((category, index) => <Cell key={category.name} fill='var(--color-total)' fillOpacity={index === 0 ? 1 : 0.22} />)}
                        <LabelList dataKey='total' position='top' fill='var(--foreground)' fontSize={12} formatter={format} />
                      </Bar>
                    </BarChart>
                  </ChartContainer>
                </div>
                <details className='group mt-5 border-t pt-4 text-sm'>
                  <summary className='text-muted-foreground w-fit cursor-pointer rounded-sm underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring'>Ver datos por categoría</summary>
                  <div className='mt-4 overflow-x-auto'>
                    <table className='w-full text-left text-xs tabular-nums'>
                      <caption className='sr-only'>Productos por categoría y estado de publicación</caption>
                      <thead className='text-muted-foreground border-b'><tr><th scope='col' className='py-2 pr-4 font-medium'>Categoría</th>{SERIES.map(({ key, label }) => <th scope='col' className='px-2 py-2 text-right font-medium' key={key}>{label}</th>)}<th scope='col' className='py-2 pl-2 text-right font-medium'>Total</th></tr></thead>
                      <tbody className='divide-y'>{categories.map(category => <tr key={category.name}><th scope='row' className='py-3 pr-4 font-medium'>{category.name}</th>{SERIES.map(({ key }) => <td className='px-2 py-3 text-right' key={key}>{format(category[key])}</td>)}<td className='py-3 pl-2 text-right font-medium'>{format(category.total)}</td></tr>)}</tbody>
                    </table>
                  </div>
                </details>
              </>
            ) : <EmptyChart title='Aún no hay productos' description='Registra tu primer repuesto para ver la distribución por categoría.' />}
          </CardContent>
        </Card>

        <Card className='min-w-0'>
          <CardHeader>
            <CardTitle className='text-lg font-semibold'>Estado de publicación</CardTitle>
            <CardDescription>Disponibilidad en el catálogo público</CardDescription>
            <CardAction><DetailsLink to='/admin/productos?filter=publicar' label='Ver publicación' /></CardAction>
          </CardHeader>
          <CardContent>
            {stats.total ? (
              <>
                <ChartContainer config={publicationConfig} className='mx-auto h-48 w-full max-w-64 aspect-auto' role='group' aria-label={`${percent(stats.published, stats.total)}% del catálogo publicado; ${format(stats.published)} de ${format(stats.total)} productos.`}>
                  <PieChart>
                    <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey='key' />} />
                    <Pie data={activeStates} dataKey='count' nameKey='key' innerRadius={62} outerRadius={82} paddingAngle={activeStates.length > 1 ? 3 : 0} startAngle={300} endAngle={660} stroke='var(--card)' strokeWidth={2} isAnimationActive={false}>
                      <Label content={({ viewBox }) => viewBox && 'cx' in viewBox ? (
                        <text x={viewBox.cx} y={viewBox.cy} textAnchor='middle' dominantBaseline='middle'>
                          <tspan x={viewBox.cx} y={viewBox.cy - 5} className='fill-foreground text-2xl font-semibold'>{percent(stats.published, stats.total)}%</tspan>
                          <tspan x={viewBox.cx} y={viewBox.cy + 21} className='fill-muted-foreground text-xs'>publicado</tspan>
                        </text>
                      ) : null} />
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <table className='mt-3 w-full text-sm tabular-nums'>
                  <caption className='sr-only'>Estado de publicación del catálogo</caption>
                  <thead className='sr-only'><tr><th scope='col'>Estado</th><th scope='col'>Productos</th><th scope='col'>Porcentaje</th></tr></thead>
                  <tbody>{states.map(({ key, label, color, count }) => <tr key={key}>
                    <th scope='row' className='py-2 text-left font-normal'><span className='inline-flex items-center gap-2'><span className='size-2.5 rounded-sm' style={{ backgroundColor: color }} aria-hidden='true' />{label}</span></th>
                    <td className='py-2 text-right font-medium'>{format(count)}</td>
                    <td className='text-muted-foreground py-2 pl-3 text-right'>{percent(count, stats.total)}%</td>
                  </tr>)}</tbody>
                </table>
                <p className='text-muted-foreground mt-5 border-t pt-4 text-xs leading-5'>Para aparecer en el catálogo público, un producto debe estar activo y tener al menos una imagen.</p>
              </>
            ) : <EmptyChart title='Tu catálogo empieza aquí' description='Cuando registres productos, verás cuántos están listos para publicar.' />}
          </CardContent>
        </Card>
      </div>

      <Card className='min-w-0'>
        <CardHeader>
          <CardTitle className='text-lg font-semibold'>Actividad del catálogo</CardTitle>
          <CardDescription>Productos registrados en los últimos seis meses · hora de Lima</CardDescription>
          <CardAction><CalendarDays className='text-muted-foreground mt-1 size-5' aria-hidden='true' /></CardAction>
        </CardHeader>
        <CardContent className='grid min-w-0 gap-6 md:grid-cols-[1fr_3fr]'>
          <div className='flex flex-col justify-center gap-3'>
            <span className='bg-chart-2/10 text-chart-2 flex size-10 items-center justify-center rounded-lg'><Package className='size-5' aria-hidden='true' /></span>
            <span className='text-3xl font-semibold tracking-tight tabular-nums'>{format(registrationTotal)}</span>
            <p className='text-muted-foreground max-w-64 text-sm leading-6'>Nuevos repuestos con fecha de creación dentro de este período.</p>
          </div>
          <div className='min-w-0'>
            <ChartContainer config={registrationConfig} className='h-44 w-full aspect-auto' role='group' aria-label={`Registros por mes: ${registrationData.map(item => `${item.month}, ${item.count}`).join('; ')}.`}>
              <AreaChart data={registrationData} margin={{ top: 12, right: 12, bottom: 0, left: 0 }} accessibilityLayer>
                <defs><linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stopColor='var(--color-count)' stopOpacity={0.18} /><stop offset='100%' stopColor='var(--color-count)' stopOpacity={0.01} /></linearGradient></defs>
                <CartesianGrid vertical={false} strokeDasharray='4 4' stroke='var(--border)' />
                <XAxis dataKey='month' axisLine={false} tickLine={false} tickMargin={12} fontSize={11} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={30} fontSize={11} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area type='monotone' dataKey='count' stroke='var(--color-count)' strokeWidth={2.5} fill={`url(#${gradientId})`} isAnimationActive={false} />
              </AreaChart>
            </ChartContainer>
            {!registrationTotal && <p className='text-muted-foreground mt-3 text-xs'>No hay registros con fecha de creación en este período.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
