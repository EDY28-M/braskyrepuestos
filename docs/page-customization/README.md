# Personalización de página

Publicado en producción el 26 de octubre de 2026. Acceso de administrador: Gestión → Personalización de página, debajo de Usuarios; ruta `/admin/personalizacion`.

- Banners: agregar, reemplazar, ordenar y eliminar; imagen móvil opcional, descripción, botón y destino interno. Hasta12.
- Empresa: galería con imagen, descripción, pie, orden y eliminación. Hasta6.
- Envíos: reemplazar o quitar imagen sin eliminar el texto de la sección. Desde el 7 de noviembre se muestra en un marco grande, completa y sin pie; la descripción se conserva como texto alternativo accesible.
- Logo: reemplazo en cabecera, menú móvil y pie, o restauración del original.
- Cambios en borrador hasta Guardar cambios; vistas previas y descarte. PNG/JPG/WebP hasta8MB, optimizados mediante el codificador nativo del navegador.

La configuración se guarda en `site_settings.page_content_json` (migración `20261026161510_EditablePageContent`) y el logo en la columna existente. Los archivos viven en `/var/lib/brasky/site-images`, fuera del despliegue. URLs únicas, caché immutable de un año y ETag; configuración en la caché pública de TanStack/sessionStorage, revalidada al abrir/enfocar y entre pestañas al guardar. Un error de red conserva la última configuración válida. No se necesita Redis.

API: GET público `/api/site-settings/public`; GET/PUT de administrador `/api/site-settings`; POST de administrador `/api/site-settings/images`; GET público `/api/site-settings/images/{nombre}`. Vendedor no puede gestionar el contenido. La revisión `expectedUpdatedAt` rechaza un formulario desactualizado.

Validación: `integration-review.json` cubre CRUD y subida reales en una base aislada, permisos, validaciones, actualización entre pestañas, caché con API de metadatos inaccesible, ETag304, colecciones vacías, móvil320/390, tema oscuro y WCAG. `production-review.json` confirma editor y sidebar publicados, guardado de los valores actuales, subida persistente, caché y contenido público conservado. Cuatro pruebas unitarias de caché, ESLint, build .NET/Vite y escáner de layout correctos.

Script de integración: `frontend/scripts/verify-page-customization.mjs`, fijado al entorno aislado `127.0.0.1:5182`; requiere una API de pruebas y datos iniciales. La base y los archivos temporales utilizados para esta verificación se eliminaron. Respaldos de la publicación previa: `/var/backups/brasky/20261026-page-customization/`; respaldo del registro original y código en `before/`. No se cambió ninguna imagen pública durante la publicación.
