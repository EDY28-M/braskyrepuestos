# Brasky Backend

API de Brasky construida con **ASP.NET Core 10**, **Entity Framework Core** y
**MySQL 8**. Sigue una arquitectura en capas pragmática: dominio, aplicación,
infraestructura y API. No reutiliza el código ni la base de datos de ORC
Inversiones; solo toma como referencia el patrón de capas y el contrato que ya
consumía el frontend.

## Arquitectura

```
backend/
├── src/
│   ├── Brasky.Domain/          Entidades y constantes. No depende de nada.
│   ├── Brasky.Application/     DTOs, puertos, servicios de caso de uso y mapeos.
│   ├── Brasky.Infrastructure/  EF Core, repositorios, JWT, BCrypt, archivos y Excel.
│   └── Brasky.Api/             Controladores, middleware, configuración y arranque.
├── deploy/                     Unidad systemd y configuración de nginx.
├── database/                   Respaldo SQL de la base.
└── Brasky.Backend.slnx
```

Reglas de dependencia: `Api → Application → Domain` e
`Infrastructure → Application`. La API no contiene lógica de negocio; los
controladores solo traducen HTTP a casos de uso.

## Requisitos

- .NET SDK 10
- MySQL 8.4
- Node 22 (solo para el frontend)

## Base de datos

- Base: `BraskyDb` (`utf8mb4_unicode_ci`)
- Usuario: `brasky` (permisos solo sobre `BraskyDb`)
- Migraciones EF: `src/Brasky.Infrastructure/Persistence/Migrations`
- Respaldo: `database/brasky-dump.sql`

Crear la base y el usuario (como root de MySQL):

```sql
CREATE DATABASE BraskyDb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'brasky'@'localhost' IDENTIFIED BY '<password>';
CREATE USER 'brasky'@'127.0.0.1' IDENTIFIED BY '<password>';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, DROP
  ON BraskyDb.* TO 'brasky'@'localhost', 'brasky'@'127.0.0.1';
```

La aplicación aplica las migraciones y siembra los datos iniciales al arrancar
(roles, usuarios, categorías, marcas, catálogo de ejemplo y ajustes del sitio).

## Configuración

Las credenciales **no se guardan en `appsettings.json`**. En desarrollo viven en
`appsettings.Development.json` (permisos 600); en producción en
`/etc/brasky/api.env` (permisos 600):

```ini
ASPNETCORE_ENVIRONMENT=Production
ASPNETCORE_URLS=http://127.0.0.1:5080
ConnectionStrings__DefaultConnection=Server=127.0.0.1;Port=3306;Database=BraskyDb;Uid=brasky;Pwd=...;CharSet=utf8mb4
Jwt__Key=<clave de 64+ caracteres>
Jwt__Issuer=BraskyAPI
Jwt__Audience=BraskyClient
Jwt__ExpirationHours=8
Seed__AdminUsername=admin
Seed__AdminEmail=admin@brasky.pe
Seed__AdminPassword=<password inicial>
Seed__VendedorUsername=vendedor
Seed__VendedorEmail=vendedor@brasky.pe
Seed__VendedorPassword=<password inicial>
CorsOrigins=http://173.249.205.5:8081
```

Cambia las contraseñas iniciales después del primer arranque desde el módulo
**Usuarios** del panel.

## Desarrollo

```bash
dotnet restore
dotnet run --project src/Brasky.Api
```

La API escucha en `http://127.0.0.1:5080`. El frontend la consume con
`VITE_API_BASE_URL=/api` y su proxy de Vite (`BRASKY_API_PROXY`).

Migraciones:

```bash
dotnet tool restore
dotnet ef migrations add Nombre --project src/Brasky.Infrastructure --startup-project src/Brasky.Api
dotnet ef database update --project src/Brasky.Infrastructure --startup-project src/Brasky.Api
```

## Endpoints principales

| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/api/auth/login` | Público (rate limit) |
| POST | `/api/auth/forgot-password` | Público (rate limit) |
| POST | `/api/auth/reset-password` | Público (rate limit) |
| GET | `/api/products`, `/api/products/{id}` | JWT |
| GET | `/api/products/available`, `/recent` | JWT |
| POST/PUT/PATCH/DELETE | `/api/products...` | Administrador |
| POST | `/api/products/bulk-import`, `/bulk-import-file` | Administrador |
| GET | `/api/products/public/active`, `/featured`, `/brands`, `/categories` | Público |
| GET | `/api/categories`, `/api/nombremarcas` | JWT |
| Escritura | `/api/categories`, `/api/nombremarcas` | Administrador |
| CRUD | `/api/users` | Administrador |
| GET | `/api/site-settings/public` | Público |
| POST | `/api/contact` | Público (rate limit) |
| GET | `/health` | Público |

## Seguridad implementada

- Contraseñas con **BCrypt** (factor 12) y verificación de costo equivalente
  para usuarios inexistentes (evita enumeración por tiempo).
- **JWT** firmado con clave de 64+ caracteres, expiración configurable,
  `iss`/`aud` validados, rol en claim `role`.
- Autorización por rol: el vendedor solo lee; las escrituras y la gestión de
  usuarios/ajustes son exclusivas del administrador.
- **Rate limiting** por IP en login, recuperación y contacto (20/30 por minuto).
- Validación de DTOs con DataAnnotations y respuestas de error uniformes.
- Consultas parametrizadas vía EF Core (sin SQL concatenado).
- Errores internos ocultos en producción.
- Cabeceras `nosniff`, `SAMEORIGIN`, `Referrer-Policy` y `Permissions-Policy`.
- Servicio systemd sin privilegios, `ProtectSystem=strict`, `ProtectHome` y
  escritura limitada a `/var/lib/brasky`.
- MySQL escucha solo en `127.0.0.1`; el usuario de la app no accede a otras bases.

### Pendientes recomendados

- Configurar SMTP para que la recuperación de contraseña envíe correos reales.
- Publicar detrás de HTTPS (dominio + certificado) antes de abrir el panel a
  Internet; hoy la instancia se sirve por HTTP en el puerto 8081.
- Programar respaldos automáticos de `BraskyDb`.

## Despliegue

```bash
# Backend
dotnet publish src/Brasky.Api/Brasky.Api.csproj -c Release -o /opt/brasky-api
sudo install -m 0644 deploy/brasky-api.service /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl restart brasky-api

# Nginx
sudo install -m 0644 deploy/nginx-brasky.conf /etc/nginx/conf.d/brasky.conf
sudo nginx -t && sudo systemctl reload nginx
```

El frontend se publica en `/var/www/brasky-frontend` con
`VITE_API_BASE_URL=/api` (sin `VITE_DEMO_MODE`).

## Diferencias deliberadas con ORC Inversiones

- Dominio propio de Brasky (repuestos, catálogo, marcas y contenido del sitio).
- Sin MediatR, AutoMapper, Dapper, Serilog ni caché distribuida: menos capas
  accidentales y dependencias, más fácil de mantener.
- Repositorios explícitos y servicios de aplicación con dependencias visibles.
- MySQL con nombres de tabla en `snake_case` y configuración Fluent por entidad.
- Contrato HTTP compatible con el frontend existente, pero implementación y
  estructura propias.
