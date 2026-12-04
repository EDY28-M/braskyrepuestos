# Validación de Brasky

## Rediseño claro del interior — 23 de octubre de 2026

Se reemplazó la presentación del panel por un sistema claro: fondo #F3F6F7 como el acceso, superficies blancas, acción azul marino #153B61, Manrope local, bordes finos y pesos regulares. La estructura y los formularios se inspiran en `/root/proyectos/frontend`; los adjuntos Recaudo aportan sencillez de controles. Las referencias se trataron como datos de diseño y no se modificaron.

Alcance: shell y navegación de administrador/vendedor, resumen, listado de productos, creación/edición, ficha técnica, imágenes, publicación, disponibles y detalle; categorías, marcas, usuarios, personalización y pantallas de acceso denegado. El login aprobado mantiene su composición y Mantener mi sesión, sin selector de roles ni credenciales visibles.

## Verificación

- Build normal de producción completado: `admin-build-log.txt`. Sin demo embebida.
- Paridad: 206 hashes intactos del proyecto original, 118 archivos migrados, 39 declaraciones de rutas originales presentes (40 con la vista general), cuatro servicios HTTP y once archivos funcionales preservados. Registro `admin-parity.txt`. La comprobación de campos reconoce los nuevos formularios compartidos.
- Cuatro pruebas unitarias de autenticación, permisos, revocación, recuperación y validaciones de la demo aprobadas: `admin-unit-log.txt`.
- Diez pantallas comprobadas con Chromium y Axe, sin incidencias WCAG 2 A/AA y 2.1 AA detectadas, sin errores de JavaScript ni desbordamientos del documento a 1440, 768, 390 y 320 px. Resultado `admin-review.json` y capturas `screenshots/admin-*.png`.
- Detalle de producto e importación revisados en escritorio; detalle también en móvil. Axe sin incidencias detectadas: `admin-modal-review.json`.
- Se corrigió una carrera entre la edición del buscador y la navegación: borrar el texto y cambiar de filtro rápidamente ya no restaura una búsqueda anterior. Se mantienen búsqueda AND, navegación por URL y restauración del filtro al volver de edición.
- Suite funcional: 16 casos aprobados en la ejecución general; el recorrido de rutas agotó el presupuesto de 90 s mientras se compilaba en paralelo. Se repitió por separado con 180 s y aprobó todas las rutas (2,4 min), sin errores de JavaScript. Evidencia en `admin-final-suite-log.txt`, `admin-final-suite-results.json` y `admin-route-log.txt`. Son 17 casos funcionales verificados; los informes originales se conservan sin alterar.
- Se corrigió también el editor de ficha técnica para mostrar los datos que llegan de forma asíncrona al abrir edición. La prueba reforzada crea especificaciones, vuelve a abrirlas, comprueba sus valores y guarda el producto: aprobada en `admin-product-editor-log.txt`.

Las pruebas automáticas comprueban los flujos de login/sesión, rutas públicas y privadas, filtros y publicación, CRUD, roles, Excel, personalización, recuperación, responsive y diálogos. La auditoría automática no constituye certificación de accesibilidad ni sustituye uso manual con tecnologías de asistencia.

## Entorno y límites

La demo aislada se sirve en `http://localhost:5179/admin/login`. El usuario introduce sus credenciales manualmente; se guardan únicamente en el archivo local ignorado `.demo/credentials.json`. Playwright usa un servidor y un estado independientes en 5188. Las entidades de la demo no son datos comerciales reales.

No se cambió el original ORCInversiones ni el proyecto de referencia. En ese momento no se desplegó ningún backend real ni base de datos; después se añadió únicamente la API de demostración en memoria descrita al final de este documento. El build normal conserva los contratos reales; la integración con un backend real requiere el entorno de pruebas autorizado. Las pruebas E2E bloquean imágenes externas heredadas, por lo que no certifican su disponibilidad.

## Producción con API de demostración — 23 de octubre de 2026

La instancia `http://173.249.205.5:8081` pasó de servir solo estáticos (con `/api` en 404) a servir la misma experiencia que `npm run demo`, con una API de demostración en proceso Node:

- `server/prod-api-server.mjs` reutiliza el emulador `demo/server.mjs` (datos en memoria, JWT firmado, usuarios scrypt) y escucha en `127.0.0.1:8090`.
- `deploy/brasky-demo-api.service` lo ejecuta como servicio systemd habilitado al arranque; `deploy/nginx-brasky.conf` reenvía `/api/*` a ese puerto.
- Build de producción con `VITE_DEMO_MODE=1`: el panel muestra el distintivo «Demo» y activa el buzón local de recuperación.
- Credenciales en `/var/lib/brasky-demo/credentials.json` (0600), copiadas de `.demo/credentials.json` en el primer despliegue. `/api/demo/access` queda deshabilitado.
- `scripts/deploy-production.sh` (`npm run deploy:prod`) hace build, publica, reinstala servicio y nginx, y verifica el login.

Verificación end-to-end (`scripts/verify-production-demo.mjs`) contra `127.0.0.1:8081` y contra `http://173.249.205.5:8081`: **20/20 comprobaciones OK** — login de administrador y vendedor, siete módulos del panel, listado de usuarios, buzón demo, home y catálogo públicos, `/api/demo/access` → 404, login inválido → 401, login en contexto **no seguro** (`window.isSecureContext === false`, sin `crypto.randomUUID`) y ninguna petición a ORC/5095. Captura: `screenshots/production-demo-admin.png`.

Corrección posterior: el primer intento del usuario en `http://173.249.205.5:8081` mostró «crypto.randomUUID is not a function». `crypto.randomUUID()` solo existe en contextos seguros (HTTPS o localhost); la producción se sirve por HTTP en una IP. Se sustituyó en `NotificationContext` por `src/utils/id.js` (`randomId()`), que usa `crypto.getRandomValues` como fallback válido también en HTTP. Verificado en el navegador real sobre la IP pública.

Límites: sin base de datos; los datos y cambios se pierden al reiniciar `brasky-demo-api`; no debe usarse como backoffice definitivo ni con datos reales.

## Acceso aprobado e historial

Los registros y capturas de las iteraciones anteriores se conservan como evidencia histórica. El acceso blanco utiliza una fotografía servida localmente (`frontend/public/auth/taller-mecanico.jpg`, procedencia en `FOTO.md`), Inter local, acción azul mate, logo centrado sin marco y tarjeta de altura ajustada. Mantener mi sesión controla sessionStorage o localStorage y se verifica mediante recargas, contextos nuevos y cierre de sesión.


## Dashboard minimalista — 23 de octubre de 2026

Se eliminaron los indicadores con iconos grandes y los acentos multicolor según la última corrección del usuario. El dashboard utiliza métricas compactas sin iconos, columnas simples azul marino y una dona de publicación en azules y grises. La navegación usa Phosphor Duotone de 20 px.

Validación de esta revisión:
- 7 pruebas unitarias correctas, incluidas partición de estados, agrupación y catálogo vacío.
- ESLint de archivos modificados y build de producción: correctos. El lint general conserva 33 errores y 6 avisos en otros archivos.
- scripts/review-dashboard.mjs en desarrollo y en la IP pública de producción: sin errores JavaScript ni infracciones axe; sin desbordamientos entre 320 y 1440 px. Verifica indicadores, tooltips, tabla desplegable, drawer y colapso del menú. Desarrollo también verifica catálogos vacío, único y con muchas categorías de nombres largos.
- Comprobación directa en producción: login, listado de productos, búsqueda AND y filtro de borradores correctos.
- La prueba E2E anterior de filtros tuvo timeout esperando la pantalla Productos del servidor Vite de pruebas. Diagnóstico conservado en dashboard-product-filters-retry.txt; la comprobación directa de producción sí pasó.

Estáticos publicados en /var/www/brasky-frontend. Backup previo: /root/proyectos/Brasky/.backups/dashboard-release.XSDMyd/production-before.tar.gz. Se conservaron los chunks anteriores para sesiones abiertas y la API demo siguió activa sin reinicio. Evidencias: dashboard-development-review.json, dashboard-production-review.json, dashboard-build-log.txt y capturas dashboard-production-*.png.


## Encabezado compacto — 23 de octubre de 2026

El bloque de marca/subtítulo/buscador global/avatar y la fila Inicio se sustituyen por una barra blanca con la ruta actual y el nombre de usuario. Altura: 56 px en escritorio y 52 px en móvil. El perfil conserva correo, rol y cierre de sesión; la búsqueda propia de productos permanece en su pantalla.

- ESLint de AppShell.jsx y SessionMenu.jsx: correcto.
- Build de producción con VITE_DEMO_MODE=1: correcto.
- Desarrollo: rutas productos, resumen, crear producto y categorías verificadas; perfil y Escape, menú móvil y foco correctos; 0 errores JavaScript y 0 infracciones axe. Sin desbordamiento a 320, 390, 768, 1024 y 1440 px.
- Producción: comprobación de administrador y vendedor, perfil y cierre de sesión; capturas header-minimal-production*.png e informe header-minimal-production-review.json.
- Publicados únicamente los estáticos; no se reinició la API demo. Backup: /root/proyectos/Brasky/.backups/header-release.vzb8BI/production-before.tar.gz.

Fuentes modificadas: frontend/src/layouts/AppShell.jsx, frontend/src/components/system/SessionMenu.jsx y frontend/src/styles/admin.css.


## Alineación de miniaturas y títulos — 23 de octubre de 2026

Se separó la fila de miniatura/título del bloque de códigos y descripción. Una rejilla centra verticalmente imagen y nombre; los metadatos comparten la misma columna del título.

Build correcto. Revisión visual y geométrica en desarrollo para Todos, Publicar y Borradores a 1440, 768, 390 y 320 px: diferencia máxima entre centros de 0,008 px, sin desbordamiento del documento ni errores JS. Verificación equivalente en producción a 1440, 390 y 320 px. Informes product-title-alignment-development-review.json y product-title-alignment-production-review.json; capturas product-title-alignment-*.png.

Publicados solo estáticos, sin reiniciar la API. Backup: /root/proyectos/Brasky/.backups/product-alignment-release.4S0H59/production-before.tar.gz; fuentes previas en .backups/product-title-alignment-before.tar.gz.


## Búsqueda global y menú de usuario — 23 de octubre de 2026

La última referencia del usuario reintroduce búsqueda en el encabezado y avatar con iniciales. El buscador muestra módulos autorizados y productos reales por nombre/código, con resultados desplegables, contador, navegación por ratón o teclado y acción para ver todos. El listado comparte la normalización de códigos y acentos; conserva búsqueda AND en descripción y ficha técnica.

El menú muestra los datos de la sesión, Mi perfil, Ajustes de pantalla y cierre de sesión. Menú lateral reducido y Filas compactas se aplican inmediatamente y persisten en el navegador. La campana muestra productos reales pendientes de imagen/publicación y abre los filtros correspondientes.

Validación:
- 13 pruebas unitarias correctas: permisos, normalización de códigos/acentos, tokens AND, límite de resultados, catálogo y seguridad de la demo.
- ESLint de los componentes nuevos/modificados de encabezado y utilidades: correcto.
- Build de producción correcto.
- scripts/review-global-search.mjs verifica administrador y vendedor, navegación con flechas/Enter, productos seleccionados y búsqueda completa, códigos sin guiones, ausencia de resultados, permisos, perfil, Escape/foco, persistencia de ajustes, avisos y cierre de sesión.
- Revisión a 768, 390 y 320 px: desplegables dentro de la pantalla, sin desbordamiento del documento.
- axe en búsqueda de escritorio/móvil, menú y ajustes: sin infracciones detectadas.

Se corrigió la pérdida del texto al remontar el buscador por key=location.key y el desfase entre buscar un código sin guiones en el desplegable y abrir el listado completo. Se ajustó el foco del buscador para mostrar un único contorno exterior, sin el rectángulo global dentro del campo.

Publicación solo de estáticos, API demo sin reinicio. Backup: /root/proyectos/Brasky/.backups/global-search-release.UQtQZX/production-before.tar.gz. Evidencias global-search-development-review.json, global-search-production-review.json, global-search-build-log.txt y capturas global-search-*.png.
