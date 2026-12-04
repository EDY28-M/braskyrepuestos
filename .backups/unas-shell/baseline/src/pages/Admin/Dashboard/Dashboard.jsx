import { Plus, ArrowUpRight, Tags, Layers, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useProducts } from '../../../hooks/useProducts';
import { usePermissions } from '../../../hooks/usePermissions';
import { PERMISSIONS } from '../../../utils/permissions';
import { Button } from '../../../components/ui/button.tsx';
import { Card, CardContent } from '../../../components/ui/card.tsx';
import PageLoader from '../../../components/common/PageLoader';
import CatalogOverview from '../../../features/CatalogOverview';
import DashboardProducts from './DashboardProducts';

const modules = [
  { to: '/admin/categorias', label: 'Administrar categorías', icon: Layers, permission: PERMISSIONS.CATEGORIAS_VIEW },
  { to: '/admin/nombre-marca', label: 'Administrar marcas', icon: Tags, permission: PERMISSIONS.MARCAS_VIEW },
  { to: '/admin/usuarios', label: 'Administrar usuarios', icon: Users, permission: PERMISSIONS.USUARIOS_VIEW },
];

export default function Dashboard() {
  const { data: products = [], isLoading, error, refetch } = useProducts();
  const { can } = usePermissions();

  return (
    <div className='flex min-w-0 flex-col gap-6'>
      <div className='flex flex-wrap items-start justify-between gap-4'>
        <div className='space-y-1'>
          <h1 className='text-2xl font-semibold tracking-tight'>Vista general</h1>
          <p className='text-muted-foreground text-sm'>El estado de tu catálogo y las tareas para mantenerlo al día.</p>
        </div>
        <div className='flex flex-wrap items-center gap-2'>
          <Button variant='outline' nativeButton={false} render={<Link to='/repuestos' target='_blank' rel='noopener noreferrer' />}>
            Ver catálogo <ArrowUpRight className='size-4' aria-hidden='true' />
          </Button>
          {can(PERMISSIONS.PRODUCTOS_CREATE) && <Button nativeButton={false} render={<Link to='/admin/productos/crear' />}>
            <Plus className='size-4' aria-hidden='true' /> Nuevo producto
          </Button>}
        </div>
      </div>

      {isLoading ? <PageLoader /> : error ? (
        <Card><CardContent className='flex flex-col items-start gap-4'>
          <p className='text-destructive text-sm' role='alert'>{error.message || 'No se pudo cargar el catálogo. Comprueba la conexión e inténtalo de nuevo.'}</p>
          <Button variant='outline' onClick={() => refetch()}>Reintentar</Button>
        </CardContent></Card>
      ) : (
        <>
          <CatalogOverview products={products} charts />
          <DashboardProducts />
          <nav className='flex flex-wrap gap-2' aria-label='Administración del catálogo'>
            {modules.filter(module => can(module.permission)).map(({ to, label, icon: Icon }) => (
              <Button key={to} variant='outline' size='sm' nativeButton={false} render={<Link to={to} />}>
                <Icon className='size-4' aria-hidden='true' /> {label}
              </Button>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}
