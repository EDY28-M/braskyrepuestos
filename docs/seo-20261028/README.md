# SEO, sitemap y rastreo de BRAKSY

Encargo: permitir que BRAKSY pueda aparecer por nombre/códigos del producto, marca, categoría, aplicación y búsquedas de repuestos en Lima, tomando ORC como referencia de solo lectura. El usuario autorizó ahora SEO, antes excluido. Después confirmó con una captura que creó la propiedad de dominio `braksyrepuestos.com` en Search Console; el TXT público de verificación también está presente en DNS.

## Implementación

- El VPS entrega el HTML completo de los mismos componentes React del sitio, tanto a visitantes como a bots. Incluye los datos públicos iniciales, estilos y estado de consultas para que el navegador hidrate la página sin perder el diseño. No hay detección por User-Agent ni contenido oculto reservado a Google.
- Servicio independiente `brasky-seo.service`, usuario brasky, puerto loopback 8789, bundle autocontenido en `/opt/brasky-seo`; usa exclusivamente la API BRAKSY 5080. ORC conserva sus archivos y su servicio 8788.
- Cada producto publicado tiene título, descripción, canonical, OpenGraph/Twitter y contenido HTML con nombre, código, referencia comercial, imágenes, descripción y ficha técnica. Schema Product incorpora propiedades reales de la ficha y BreadcrumbList. No se inventan ofertas, precios, stock, reseñas ni puntuaciones. Sin precios/ofertas/reseñas no se promete elegibilidad para resultados enriquecidos de compra.
- Portada orientada a repuestos en Lima, líneas coreanas/japonesas/chinas y atención coordinada en Ate. Organización con teléfono y área de atención confirmados; no se inventa dirección exacta ni horarios. Se retiran textos SEO antiguos sobre frenos y despachos diarios.
- Categorías, marcas y combinaciones reales con productos tienen páginas canónicas individuales. La paginación usa enlaces HTML y `?page=N`, con contenido y canonical propios. Modelo/aplicación se indexan como contenido real de las fichas: deben estar completados por el negocio para esas búsquedas.
- Rutas antiguas por ID, slugs de producto desactualizados y filtros heredados redirigen 301 a la URL actual. Productos no públicos, rutas/combinaciones inexistentes y páginas fuera de rango responden 404. No se redirigen indiscriminadamente al Inicio.
- Categorías válidas pero vacías y búsquedas/filtros no canónicos se marcan noindex y se excluyen del sitemap. Las páginas privadas conservan autenticación y reciben noindex. No se bloquean imágenes de producto alojadas bajo `/api/site-settings/images/`.
- `/sitemap.xml` es un índice dinámico con mapas de productos y categorías/marcas. Solo enumera páginas publicadas y canónicas, incluye imágenes y fechas reales de modificación (tratadas como UTC). Se generan partes si hay más de 10 000 productos en una sección. Actualmente: 14 productos y 37 URLs indexables en total. Refresco de caché: 15 segundos; altas/ediciones/despublicaciones se reflejan sin recompilar el sitemap.
- Errores temporales de API responden 503 con Retry-After: 30, evitando marcar productos existentes como desaparecidos. Se soportan GET/HEAD, ETag/304 y escape seguro de JSON/metadatos.

## Pruebas

- 23 pruebas unitarias, ESLint y compilaciones Vite cliente/SSR.
- Comprobación de las 37 URLs del sitemap: 200, canonical exacto, robots indexable, HTML real. Las 14 fichas contienen nombre y ambos códigos antes de ejecutar JavaScript.
- Verificación de igualdad de respuesta entre Googlebot y visitante; navegación sin JavaScript, segunda página, imágenes/WhatsApp, datos JSON, hidratación y navegación SPA a 1440/390 px.
- Matriz de 301/404/noindex para IDs heredados, cambios de slug, retirados, categorías vacías, filtros y paginación inválida.
- API caída simulada sin tocar la API real: 503/Retry-After. Informe `outage.json`.
- Producción: las cinco comprobaciones completas de `production.json` pasaron sin errores. Se verificó también ETag/304 con gzip y validadores débiles/listas, tal como los emite nginx. La prueba del admin/importador de solo lectura pasó sin enviar ninguna importación.
- `protected-state.json`: 331 archivos protegidos del admin, backend y ORC sin cambios; filas de productos idénticas a la línea base. XML válido: 23 URLs de categorías/marcas/portada/catálogo y 14 de productos. DNS A correcto y sin AAAA desviado.

## Despliegue y traslado

`npm run deploy:prod` compila cliente y servidor, publica el bundle SSR, instala/reinicia `brasky-seo.service`, verifica respuesta real y recarga nginx. Estáticos y panel siguen en nginx; rutas públicas, robots y sitemaps pasan al servidor SSR. El respaldo completo incorpora `/opt/brasky-seo`, la unidad systemd y el archivo `vite.seo.config.js`.

Para un traslado se requiere Node 22+, el bundle/render y servidor, la carpeta estática, la API y BD propias de BRAKSY, y configurar el dominio/API en la unidad. Credenciales y certificados se entregan por separado. No hay dependencia del código ni BD de ORC.

## Lo que necesita la cuenta del usuario

La propiedad de dominio de Search Console ya está creada y verificada según la captura del usuario y el TXT público en DNS. El usuario confirmó después el envío del sitemap con estado «Correcto / Se ha enviado». Las inspecciones de URL desde su cuenta quedan como comprobación adicional opcional: véase `SEARCH-CONSOLE.md`. Esta sesión no tiene acceso autenticado a esa cuenta; el envío fue realizado y confirmado por el usuario. El sitio queda rastreable y preparado; Google decide la indexación y la posición. No se afirmó que ya figure en resultados. El contenido actual conserva referencias de demostración y fotos referenciales: las aplicaciones concretas, códigos OEM, descripciones y fotografías reales aportadas por el negocio son necesarias para competir en búsquedas específicas.

Documentación primaria consultada:

- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- https://developers.google.com/search/docs/specialty/ecommerce/designing-a-url-structure-for-ecommerce-sites
- https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- https://developers.google.com/search/docs/appearance/structured-data/product-snippet

## Incidencia posterior en Search Console

El índice fue aceptado y el mapa de productos figura Correcto con 14 URLs, pero una captura posterior muestra el mapa de categorías como «No se ha podido obtener», sin fecha de lectura. No se debe presentar el estado del índice como confirmación de todos sus hijos. El XML no se cambió: 18 comprobaciones actuales dan 200 y XML válido (23 URLs de catálogo/categorías/marcas), sin reproducir el fallo. Se habilitó logging específico de robots/sitemaps BRAKSY para contrastar el reintento solicitado al usuario. Informe: `sitemap-incident.json`; pasos: `SEARCH-CONSOLE.md`.

**Cierre confirmado a las 19:00 de Lima:** el reenvío directo de categorías dio Correcto según el usuario; el VPS registró Googlebot auténtico (DNS inverso y directo verificados) obteniendo el mapa con HTTP 200 en 0,021 s. Productos y categorías tienen lectura confirmada en Search Console. `sitemap-google-retry.json` contiene la evidencia. No se alteró el XML ni el catálogo; la causa del primer fallo no quedó confirmada.
