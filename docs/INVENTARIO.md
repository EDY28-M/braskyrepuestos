# Inventario funcional de ORCInversiones

Fuente: /root/proyectos/orcinversiones/fronted. Captura previa a cambios en original-sha256.json; inventario archivo a archivo con campos, handlers y endpoints en source-inventory.json.

| Módulo | Rutas / flujos | Equivalente Brasky |
| --- | --- | --- |
| Identidad | /admin/login; /login en host admin.*; /admin/forgot-password; /admin/reset-password?token= | Mismos contratos y rutas; nuevo diseño |
| Inicio admin | /admin → /admin/productos | Redirección conservada; resumen opcional /admin/resumen |
| Productos | /admin/productos; crear; editar/:id; destacados | Archivos homólogos completos |
| Categorías | /admin/categorias; crear; editar/:id | Archivos homólogos completos |
| Marcas | /admin/nombre-marca; crear; editar/:id | Archivos homólogos completos |
| Usuarios | /admin/usuarios; crear; editar/:id | Archivos homólogos completos |
| Personalización | /admin/personalizacion | Logo, forma de vitrina, imagen y overlay por categoría |
| Vendedor | /vendedor → productos; /vendedor/productos; destacados; acceso-denegado | Mismos permisos solo productos:view |
| Acceso denegado | /admin/acceso-denegado; /vendedor/acceso-denegado | Mismas protecciones y navegación |
| Público | /; /productos → /repuestos; /productos/:id; /repuestos; /repuestos/marcas/:marcaSlug; /repuestos/:slug; /repuestos/:categoriaSlug/:leafSlug; /repuestos/:categoriaSlug/:marcaSlug/:productoSlug; /:categoriaSlug/:marcaSlug/:productoSlug; /catalogo → /repuestos; /envios-provincias; /nosotros; /contacto | Todas conservadas, incluidas query/hash y slugs |

## Productos
Búsqueda AND por palabras en código, código comercial, nombre, descripción, ficha, marca y categoría; estado y página en query string; 7 por página configurable; pestañas todos/con imagen/sin imagen; publicación y destacados con actualización optimista y rollback; eliminación individual y total con confirmación; exportación XLSX; importación Excel de cuatro pasos con mapping, vista previa, paginación, errores por fila, CSV de errores y creación automática de marcas/categorías. Historial reciente con selección de límite. Disponibles: paginación, búsqueda, categoría y modal de detalle. Formularios conservan códigos manuales/autogenerados, disponibilidad, cuatro URLs de imagen, ficha técnica editable, marca, categoría y publicación.

## Autenticación y permisos
POST /auth/login recibe username/password y devuelve token/username/email/role. JWT de .NET restaurado en cliente, Bearer por interceptor; 401 dispara auth:logout excepto intentos de acceso y recuperación; logout también limpia localmente ante fallo de red. Administrador tiene 16 permisos CRUD; Vendedor solo productos:view. No hay refresh token ni WebSockets en el código. Recuperación por email y token.

## Estado y transporte
AuthContext, NotificationContext, React Query con keys por entidad, cancelación, invalidación y actualizaciones optimistas. Axios privado y público separados; retry exponencial solo HTTP idempotente; formularios y errores locales. LocalStorage para token, filtros y opciones; URL para filtros públicos/privados. Service worker PWA y carga diferida con retry ante chunks obsoletos.

## Otros módulos
Categorías: validación de nombre con letras y longitud mínima, edición y borrado total/individual. Marcas: nombre y estado; CRUD y borrado total/individual. Usuarios: email, rol, contraseña mínima seis caracteres y confirmación; crear/editar/borrar; servicio de cambio de contraseña no enlazado por interfaz original. Personalización: carga multipart de logo y medios por categoría, modo de imagen, borrado, selección de forma. Públicos: catálogo, filtros por categoría/marcas, detalle por ID y slugs, WhatsApp, contacto, envíos y nosotros. Home/About y layouts secundarios no enlazados se conservan.

## Límites originales detectados
No hay suite de tests original ni página de ingresos. No hay campana de notificaciones de servidor, solo toasts locales. /users/:id/password figura en servicio pero no en los controladores locales inspeccionados. /categories/public tiene fallback vacío; categorías públicas reales se obtienen de /products/public/categories. No se invocan rutas de Setup ni se usan credenciales mencionadas en documentos antiguos.
