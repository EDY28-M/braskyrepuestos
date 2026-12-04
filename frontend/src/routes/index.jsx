import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { Suspense } from 'react';
import { looksLikeProductSlug } from '../utils/slugUtils';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/common/ProtectedRoute';
import { PERMISSIONS } from '../utils/permissions';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import AppLoader from '../components/system/AppLoader';
import SurfaceSync from '../components/system/SurfaceSync';

// Carga de pantalla completa. Usa el loader único (AppLoader): fondo de la
// superficie activa (blanco en login/admin/vendedor), anillo giratorio y misma
// animación que el splash de index.html. Nunca hereda el gris azulado oscuro.
const FullPageLoader = () => <AppLoader />;

// Lazy loading de layouts (con retry automático ante deploy nuevo)
const AdminLayout = lazyWithRetry(() => import('../layouts/AdminLayout/AdminLayout'));
const VendedorLayout = lazyWithRetry(() => import('../layouts/VendedorLayout/VendedorLayout'));

// Lazy loading de páginas públicas
const Inicio = lazyWithRetry(() => import('../pages/Public/Inicio/Inicio'));
const Productos = lazyWithRetry(() => import('../pages/Public/Productos/Productos'));
const ProductoDetalle = lazyWithRetry(() => import('../pages/Public/ProductoDetalle/ProductoDetalle'));
const PublicNotFound = lazyWithRetry(() => import('../pages/Public/NotFound'));

// Lazy loading de páginas de admin
const AdminLogin = lazyWithRetry(() => import('../pages/Admin/Login/Login'));
const ForgotPassword = lazyWithRetry(() => import('../pages/Admin/ForgotPassword/ForgotPassword'));
const ResetPassword = lazyWithRetry(() => import('../pages/Admin/ResetPassword/ResetPassword'));
const AccessDenied = lazyWithRetry(() => import('../pages/Admin/AccessDenied/AccessDenied'));
const Dashboard = lazyWithRetry(() => import('../pages/Admin/Dashboard/Dashboard'));
const DashboardRedirect = lazyWithRetry(() => import('../pages/Admin/Dashboard/DashboardRedirect'));
const Personalizacion = lazyWithRetry(() => import('../pages/Admin/Personalizacion/Personalizacion'));

// Lazy loading de páginas de vendedor
const VendedorAccessDenied = lazyWithRetry(() => import('../pages/Vendedor/VendedorAccessDenied'));

// Lazy loading de productos
const ProductosList = lazyWithRetry(() => import('../pages/Admin/Productos/Productos'));
const ProductosCreate = lazyWithRetry(() => import('../pages/Admin/Productos/ProductosCreate'));
const ProductosEdit = lazyWithRetry(() => import('../pages/Admin/Productos/ProductosEdit'));
const ProductosDestacados = lazyWithRetry(() => import('../pages/Admin/ProductosDestacados/ProductosDestacados'));

// Lazy loading de categorías
const CategoriasList = lazyWithRetry(() => import('../pages/Admin/Categorias/CategoriasList'));
const CategoriasCreate = lazyWithRetry(() => import('../pages/Admin/Categorias/CategoriasCreate'));
const CategoriasEdit = lazyWithRetry(() => import('../pages/Admin/Categorias/CategoriasEdit'));

// Lazy loading de nombre marca
const NombreMarcaList = lazyWithRetry(() => import('../pages/Admin/NombreMarca/NombreMarcaList'));
const NombreMarcaCreate = lazyWithRetry(() => import('../pages/Admin/NombreMarca/NombreMarcaCreate'));
const NombreMarcaEdit = lazyWithRetry(() => import('../pages/Admin/NombreMarca/NombreMarcaEdit'));

// Lazy loading de usuarios
const UsuariosList = lazyWithRetry(() => import('../pages/Admin/Usuarios/UsuariosList'));
const UsuariosCreate = lazyWithRetry(() => import('../pages/Admin/Usuarios/UsuariosCreate'));
const UsuariosEdit = lazyWithRetry(() => import('../pages/Admin/Usuarios/UsuariosEdit'));

// Private Route Component for Admin
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <AppLoader label="Restaurando sesión…" />;
  }

  const loginPath = typeof window !== 'undefined' && window.location.hostname.startsWith('admin.')
    ? '/login'
    : '/admin/login';

  return isAuthenticated ? children : <Navigate to={loginPath} />;
};

// Wrapper para lazy loaded components
const LazyWrapper = ({ children }) => (
  <Suspense fallback={<FullPageLoader />}>
    {children}
  </Suspense>
);

// Wrapper para páginas admin (spinner dentro del layout)
const AdminLazyWrapper = ({ children }) => (
  <Suspense fallback={<AppLoader />}>
    {children}
  </Suspense>
);

function RedirectToCatalog() {
  const location = useLocation();
  return <Navigate to={`/repuestos${location.search}${location.hash}`} replace />;
}

function RepuestosLeaf() {
  const { leafSlug } = useParams();
  if (looksLikeProductSlug(leafSlug)) {
    return <LazyWrapper><ProductoDetalle /></LazyWrapper>;
  }
  return <LazyWrapper><Productos /></LazyWrapper>;
}

const AppRoutes = () => {
  // El portal admin/vendedor vive exclusivamente en admin.orcinversionesperu.com.
  // En el dominio principal esas rutas no se renderizan (quedan inaccesibles).
  const isAdminHost = typeof window !== 'undefined' && window.location.hostname.startsWith('admin.');

  return (
    <BrowserRouter>
      <SurfaceSync />
      <Routes>
        {/* ========================================
            RUTAS PÚBLICAS - Diseño Pixel-Perfect
            Sin layout wrapper (cada página tiene header/footer propio)
            Solo se renderizan en el dominio principal (no en admin.*)
            ======================================== */}
        {!isAdminHost && (
          <>
            <Route path="/" element={<LazyWrapper><Inicio /></LazyWrapper>} />
            <Route path="/productos" element={<RedirectToCatalog />} />
            <Route path="/productos/:id" element={<LazyWrapper><ProductoDetalle /></LazyWrapper>} />
            <Route path="/repuestos" element={<LazyWrapper><Productos /></LazyWrapper>} />
            <Route path="/repuestos/marcas/:marcaSlug" element={<LazyWrapper><Productos /></LazyWrapper>} />
            <Route path="/repuestos/:slug" element={<LazyWrapper><Productos /></LazyWrapper>} />
            <Route path="/repuestos/:categoriaSlug/:leafSlug" element={<RepuestosLeaf />} />
            <Route path="/repuestos/:categoriaSlug/:marcaSlug/:productoSlug" element={<LazyWrapper><ProductoDetalle /></LazyWrapper>} />
            <Route path="/:categoriaSlug/:marcaSlug/:productoSlug" element={<LazyWrapper><ProductoDetalle /></LazyWrapper>} />
            <Route path="/catalogo" element={<RedirectToCatalog />} />
            {/* Páginas absorbidas por Inicio: conservamos enlaces viejos con ancla. */}
            <Route path="/envios-provincias" element={<Navigate to="/#envios" replace />} />
            <Route path="/nosotros" element={<Navigate to="/#empresa" replace />} />
            <Route path="/contacto" element={<Navigate to="/#contacto" replace />} />
          </>
        )}

        {/* ========================================
            PORTAL ADMIN/VENDEDOR
            En admin.* la raíz es el login. En el dominio principal
            el login vive en /admin/login (también accesible en el subdominio).
            ======================================== */}
        {isAdminHost && (
          <>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LazyWrapper><AdminLogin /></LazyWrapper>} />
          </>
        )}

        <Route path="/admin/login" element={<LazyWrapper><AdminLogin /></LazyWrapper>} />
        <Route path="/admin/forgot-password" element={<LazyWrapper><ForgotPassword /></LazyWrapper>} />
        <Route path="/admin/reset-password" element={<LazyWrapper><ResetPassword /></LazyWrapper>} />

        <Route path="/admin">
          {/* Admin Protected Routes (con layout) - SOLO ADMIN */}
          <Route
            element={
              <PrivateRoute>
                <ProtectedRoute adminOnly={true}>
                  <AdminLazyWrapper><AdminLayout /></AdminLazyWrapper>
                </ProtectedRoute>
              </PrivateRoute>
            }
          >
            {/* Redirección dinámica según rol del usuario */}
            <Route index element={<AdminLazyWrapper><DashboardRedirect /></AdminLazyWrapper>} />
            <Route path="resumen" element={<AdminLazyWrapper><Dashboard /></AdminLazyWrapper>} />

            {/* Página de Acceso Denegado dentro del layout */}
            <Route path="acceso-denegado" element={<LazyWrapper><AccessDenied /></LazyWrapper>} />

            {/* PRODUCTOS - Admin tiene acceso completo */}
            <Route path="productos" element={
              <ProtectedRoute permission={PERMISSIONS.PRODUCTOS_VIEW}>
                <AdminLazyWrapper><ProductosList /></AdminLazyWrapper>
              </ProtectedRoute>
            } />
            <Route path="productos/destacados" element={
              <ProtectedRoute permission={PERMISSIONS.PRODUCTOS_VIEW}>
                <AdminLazyWrapper><ProductosDestacados /></AdminLazyWrapper>
              </ProtectedRoute>
            } />
            <Route path="productos/crear" element={
              <ProtectedRoute permission={PERMISSIONS.PRODUCTOS_CREATE}>
                <LazyWrapper><ProductosCreate /></LazyWrapper>
              </ProtectedRoute>
            } />
            <Route path="productos/editar/:id" element={
              <ProtectedRoute permission={PERMISSIONS.PRODUCTOS_EDIT}>
                <LazyWrapper><ProductosEdit /></LazyWrapper>
              </ProtectedRoute>
            } />

            {/* CATEGORÍAS - Solo Administrador */}
            <Route path="categorias" element={
              <ProtectedRoute permission={PERMISSIONS.CATEGORIAS_VIEW}>
                <AdminLazyWrapper><CategoriasList /></AdminLazyWrapper>
              </ProtectedRoute>
            } />
            <Route path="categorias/crear" element={
              <ProtectedRoute permission={PERMISSIONS.CATEGORIAS_CREATE}>
                <LazyWrapper><CategoriasCreate /></LazyWrapper>
              </ProtectedRoute>
            } />
            <Route path="categorias/editar/:id" element={
              <ProtectedRoute permission={PERMISSIONS.CATEGORIAS_EDIT}>
                <LazyWrapper><CategoriasEdit /></LazyWrapper>
              </ProtectedRoute>
            } />

            {/* NOMBRE MARCA - Solo Administrador */}
            <Route path="nombre-marca" element={
              <ProtectedRoute permission={PERMISSIONS.MARCAS_VIEW}>
                <AdminLazyWrapper><NombreMarcaList /></AdminLazyWrapper>
              </ProtectedRoute>
            } />
            <Route path="nombre-marca/crear" element={
              <ProtectedRoute permission={PERMISSIONS.MARCAS_CREATE}>
                <LazyWrapper><NombreMarcaCreate /></LazyWrapper>
              </ProtectedRoute>
            } />
            <Route path="nombre-marca/editar/:id" element={
              <ProtectedRoute permission={PERMISSIONS.MARCAS_EDIT}>
                <LazyWrapper><NombreMarcaEdit /></LazyWrapper>
              </ProtectedRoute>
            } />

            {/* USUARIOS - Solo Administrador */}
            <Route path="usuarios" element={
              <ProtectedRoute permission={PERMISSIONS.USUARIOS_VIEW}>
                <AdminLazyWrapper><UsuariosList /></AdminLazyWrapper>
              </ProtectedRoute>
            } />
            <Route path="usuarios/crear" element={
              <ProtectedRoute permission={PERMISSIONS.USUARIOS_CREATE}>
                <LazyWrapper><UsuariosCreate /></LazyWrapper>
              </ProtectedRoute>
            } />
            <Route path="usuarios/editar/:id" element={
              <ProtectedRoute permission={PERMISSIONS.USUARIOS_EDIT}>
                <LazyWrapper><UsuariosEdit /></LazyWrapper>
              </ProtectedRoute>
            } />

            <Route path="personalizacion" element={<ProtectedRoute adminOnly><AdminLazyWrapper><Personalizacion /></AdminLazyWrapper></ProtectedRoute>} />
          </Route>
        </Route>

        <Route path="/vendedor">
          <Route
            element={
              <PrivateRoute>
                <ProtectedRoute vendedorOnly={true}>
                  <AdminLazyWrapper><VendedorLayout /></AdminLazyWrapper>
                </ProtectedRoute>
              </PrivateRoute>
            }
          >
            {/* Redirección por defecto a productos */}
            <Route index element={<Navigate to="/vendedor/productos" replace />} />

            {/* Página de Acceso Denegado para vendedor */}
            <Route path="acceso-denegado" element={<LazyWrapper><VendedorAccessDenied /></LazyWrapper>} />

            {/* PRODUCTOS - Vendedor solo puede VER */}
            <Route path="productos" element={
              <ProtectedRoute permission={PERMISSIONS.PRODUCTOS_VIEW}>
                <LazyWrapper><ProductosList /></LazyWrapper>
              </ProtectedRoute>
            } />
            <Route path="productos/destacados" element={
              <ProtectedRoute permission={PERMISSIONS.PRODUCTOS_VIEW}>
                <LazyWrapper><ProductosDestacados /></LazyWrapper>
              </ProtectedRoute>
            } />
          </Route>
        </Route>

        {/* FALLBACK */}
        <Route path="*" element={isAdminHost ? <Navigate to="/login" /> : <LazyWrapper><PublicNotFound /></LazyWrapper>} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
