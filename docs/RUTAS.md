# Matriz completa de rutas

Todas las rutas originales conservan parámetros, componentes y protecciones. El host admin.* conserva su entrada /login; los demás hosts usan /admin/login. La raíz pública permanece /; /admin mantiene su redirección a productos.

| Ruta original = Brasky | Componente / flujo | Permiso | Estado |
| --- | --- | --- | --- |
| / | Inicio | Público | Migrada |
| /productos | RedirectToCatalog | Público | Migrada |
| /productos/:id | ProductoDetalle | Público | Migrada |
| /repuestos | Productos | Público | Migrada |
| /repuestos/marcas/:marcaSlug | Productos | Público | Migrada |
| /repuestos/:slug | Productos | Público | Migrada |
| /repuestos/:categoriaSlug/:leafSlug | RepuestosLeaf | Público | Migrada |
| /repuestos/:categoriaSlug/:marcaSlug/:productoSlug | ProductoDetalle | Público | Migrada |
| /:categoriaSlug/:marcaSlug/:productoSlug | ProductoDetalle | Público | Migrada |
| /catalogo | RedirectToCatalog | Público | Migrada |
| /envios-provincias | Servicios | Público | Migrada |
| /nosotros | Nosotros | Público | Migrada |
| /contacto | Contact | Público | Migrada |
| / | Navigate | Público | Migrada |
| /login | AdminLogin | Público | Migrada |
| /admin/login | AdminLogin | Público | Migrada |
| /admin/forgot-password | ForgotPassword | Público | Migrada |
| /admin/reset-password | ResetPassword | Público | Migrada |
| /admin (índice) | DashboardRedirect | Administrador | Migrada |
| /admin/acceso-denegado | AccessDenied | Administrador | Migrada |
| /admin/productos | ProductosList | PRODUCTOS_VIEW | Migrada |
| /admin/productos/destacados | ProductosDestacados | PRODUCTOS_VIEW | Migrada |
| /admin/productos/crear | ProductosCreate | PRODUCTOS_CREATE | Migrada |
| /admin/productos/editar/:id | ProductosEdit | PRODUCTOS_EDIT | Migrada |
| /admin/categorias | CategoriasList | CATEGORIAS_VIEW | Migrada |
| /admin/categorias/crear | CategoriasCreate | CATEGORIAS_CREATE | Migrada |
| /admin/categorias/editar/:id | CategoriasEdit | CATEGORIAS_EDIT | Migrada |
| /admin/nombre-marca | NombreMarcaList | MARCAS_VIEW | Migrada |
| /admin/nombre-marca/crear | NombreMarcaCreate | MARCAS_CREATE | Migrada |
| /admin/nombre-marca/editar/:id | NombreMarcaEdit | MARCAS_EDIT | Migrada |
| /admin/usuarios | UsuariosList | USUARIOS_VIEW | Migrada |
| /admin/usuarios/crear | UsuariosCreate | USUARIOS_CREATE | Migrada |
| /admin/usuarios/editar/:id | UsuariosEdit | USUARIOS_EDIT | Migrada |
| /admin/personalizacion | Personalizacion | Administrador | Migrada |
| /vendedor (índice) | Navigate | Vendedor | Migrada |
| /vendedor/acceso-denegado | VendedorAccessDenied | Vendedor | Migrada |
| /vendedor/productos | ProductosList | PRODUCTOS_VIEW | Migrada |
| /vendedor/productos/destacados | ProductosDestacados | PRODUCTOS_VIEW | Migrada |
| /* | Navigate | Público | Migrada |

Adición: `/admin/resumen`, vista de recuentos y distribución calculados del catálogo. No sustituye ninguna ruta ni modifica la redirección original.

La cobertura E2E se documenta en VALIDACION.md. Presencia en esta matriz no implica validación contra un backend real.
