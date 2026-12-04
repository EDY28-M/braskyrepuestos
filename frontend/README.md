# Brasky — frontend BRAKSY Repuestos

Frontend React 19 + Vite del catálogo público y del panel administrativo de
**BRAKSY Repuestos**. Es un proyecto independiente: no comparte código, base de
datos ni sesión con ORC Inversiones.

- Sitio público: `/` y `/repuestos`
- Panel: `/admin/login`
- API: `/root/proyectos/Brasky/backend` (ASP.NET Core 10 + MySQL)

## Arranque local

Requisitos: Node 22, .NET SDK 10 y MySQL 8.4.

```bash
# 1) API (puerto 5080)
cd /root/proyectos/Brasky/backend
dotnet run --project src/Brasky.Api

# 2) Frontend (puerto 5178, proxy /api -> 5080)
cd /root/proyectos/Brasky/frontend
npm ci
BRASKY_API_PROXY=http://127.0.0.1:5080 npm run dev
```

Abre **http://127.0.0.1:5178/admin/login**.

Credenciales iniciales creadas por el seed (cámbialas en producción):

| Rol | Usuario | Contraseña |
| --- | --- | --- |
| Administrador | `admin` | `Brasky.Admin2026!` |
| Vendedor | `vendedor` | `Brasky.Vend2026!` |

El **Administrador** gestiona catálogo, categorías, marcas, usuarios y
personalización. El **Vendedor** solo consulta productos, categorías y marcas.

## Producción

La instancia pública es **http://173.249.205.5:8081**. Nginx sirve la SPA,
`/api` y `/uploads`; la API .NET escucha en `127.0.0.1:5080` y MySQL en
`127.0.0.1:3306`.

```bash
# Backend
cd /root/proyectos/Brasky/backend
./deploy/deploy-production.sh

# Frontend
cd /root/proyectos/Brasky/frontend
npm run deploy:prod
```

El despliegue del frontend compila con `VITE_API_BASE_URL=/api` (sin modo demo),
publica `/var/www/brasky-frontend`, instala la configuración de nginx y verifica
que la API responda y que el login rechace credenciales falsas.

## Diseño del panel

El panel y el acceso reproducen el sistema AdminCN de la referencia local
`/root/proyectos/ahu`: Geist autoalojada, superficies blancas, acciones negras,
barra lateral plegable y componentes Base UI. La implementación sigue en React
con Vite y se entrega como archivos estáticos.

- Gráficas Recharts de categorías, publicación y actividad con datos del catálogo.
- Tablas, filtros, formularios, importación/exportación y permisos existentes.
- Login, recuperación y restablecimiento con el mismo diseño de acceso.
- Buscador global, avisos del catálogo, perfil, tema claro/oscuro y densidad.
- Menú móvil accesible; estilos privados aislados del catálogo público.

Tailwind 4 se compila una vez desde `src/index.css`. La capa privada
`src/styles/admincn.css` referencia ese sistema y activa sus tokens mediante
`html[data-admincn]`, incluso en los portales de modales. No añadas otra
compilación de Tailwind al panel: cambiaría el tema público al navegar.

La licencia de la referencia está en `licenses/AdminCN-LICENSE.md`.
La validación integrada está en `../docs/admincn-review.json` y se puede repetir
con `node scripts/review-admincn.mjs` mientras `npm run demo` está activo.

## Comandos

```bash
npm run dev        # desarrollo contra la API real
npm run build      # build de producción
npm run deploy:prod
npm run lint
npm run test       # Playwright
```

## Notas de seguridad

- El token JWT se guarda en `sessionStorage` o `localStorage` según “Mantener mi
  sesión”; el backend valida firma, emisor, audiencia, expiración y rol.
- Las rutas del panel están protegidas en el cliente y en la API.
- La API aplica rate limiting, BCrypt y validación de cargas; ver
  `backend/README.md` para el detalle.
- El sitio se sirve por HTTP en el puerto 8081. Antes de exponerlo a Internet con
  un dominio, configura HTTPS (certificado y redirección desde nginx).

## Modo demo

`npm run demo` sigue disponible para trabajar sin backend, con datos en memoria
y credenciales en `.demo/credentials.json`. **No se usa en producción** y no
debe desplegarse con `VITE_DEMO_MODE=1`.
