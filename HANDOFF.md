## Actualización vigente · 28/10/2026: banner principal más alto

> Estado Google · 29/10/2026: el usuario confirmó en Inspección de URLs de `https://braksyrepuestos.com/` «La URL está en Google», «La página está indexada» y HTTPS correcto. Portada indexada; no extrapolar a todas las fichas ni garantizar posiciones por consultas. Revisión técnica en vivo correcta; evidencia `docs/indexing-status-20261029/live-audit.json`. No se requirieron cambios de código.

Por pedido explícito del usuario, el hero conserva su ancho y aumenta solo su altura en escritorio: `height: 42vw; min-height: 540px; max-height: 880px` (antes 33.333vw, mínimo 420 y máximo 640). A 2560 px pasa de 640 a 880 px; a 1440 px, de 480 a 604,8 px. La composición móvil de hasta 740 px conserva sus 620 px. Se mantienen imágenes, texto, tipografía y carrusel. Código: `frontend/src/styles/public-funcar.css`; evidencia: `docs/hero-height-20261028/`. Esta medida prevalece sobre las medidas históricas del hero descritas abajo.

---

## Actualización vigente · 28/10/2026: SEO público y Search Console

> Seguimiento Search Console RESUELTO · 28/10/2026, 19:00 Lima: tras el reenvío directo, el usuario confirmó categorías Correcto. El VPS registró Googlebot auténtico (DNS inverso y directo verificados) obteniendo `/sitemap-categories.xml` con HTTP 200 en 0,021 s. Productos (14 URLs) y categorías/catálogos (23 URLs) tienen lectura confirmada. El fallo inicial no se reprodujo y su causa no quedó confirmada; no se cambió XML ni catálogo. Evidencia: `docs/seo-20261028/sitemap-google-retry.json` y `sitemap-incident.json`. Registro exclusivo de robots/sitemaps BRAKSY: `/var/log/nginx/brasky-crawl.log`, formato cargado desde `00-brasky-crawl-log.conf`.

El usuario autorizó expresamente trabajar ahora SEO, sitemap e indexación, después de la exclusión histórica descrita abajo. Se publicó HTML completo de los mismos componentes React mediante el servicio propio `brasky-seo` en loopback 8789, con API BRAKSY 5080; nginx sigue sirviendo estáticos, API y panel privado. Dominio canónico: https://braksyrepuestos.com/. ORC mantiene su código, API, SEO y base independientes.

Las 14 fichas publicadas tienen HTML rastreable con nombre, códigos, descripción, compatibilidades cargadas, imágenes y WhatsApp; metadatos y datos estructurados usan información real sin inventar precios/stock/reseñas. Categorías, marcas, combinaciones con contenido y páginas del catálogo tienen URLs canónicas. Sitemap dinámico: https://braksyrepuestos.com/sitemap.xml, 37 URLs actuales; refleja altas/cambios/bajas sin recompilar. Desaparecidos: 404; fallos temporales: 503; búsquedas/filtros/vacíos y panel: noindex. Se conserva el diseño y la administración.

Validación en producción: 37 URLs correctas, uso sin JavaScript, hidratación, navegación, móvil, WhatsApp, redirecciones y caché comprimida; 23 pruebas unitarias. Búsqueda e importador privados pasaron la regresión de solo lectura, sin importar datos. 331 archivos protegidos y todas las filas de productos sin cambios respecto al inicio de SEO. Nuevo runtime SEO incluido en los respaldos.

El usuario ya creó la propiedad de **Dominio** `braksyrepuestos.com` en Search Console; captura y TXT público de DNS lo confirman. El usuario confirmó el envío de `https://braksyrepuestos.com/sitemap.xml` con estado «Correcto / Se ha enviado». La inspección y solicitud manual de URLs desde su cuenta es una comprobación adicional opcional. No hay acceso autenticado a Google desde esta sesión y no se puede afirmar que Google ya indexó o posicionó las páginas. Guía actual: `docs/seo-20261028/SEARCH-CONSOLE.md`; informe y pruebas: `docs/seo-20261028/README.md`. Esta sección prevalece sobre estados anteriores de SEO excluido, sitemap pendiente y URLs HTTP históricas.

---

## Actualización vigente · 28/10/2026: búsqueda e importación administrativa

Se comparó ORC como referencia de solo lectura por petición del usuario, limitando el trabajo al admin de BRAKSY: búsqueda de productos e importación Excel. El listado ya incluía los siete campos de ORC; el buscador global ahora también busca descripción/ficha, y las coincidencias privadas normalizan tildes/Unicode. Importar incorpora Destacado de punta a punta, conserva fotos existentes y admite entidades nuevas con vista previa coherente. El modo predeterminado agrega/actualiza; Sincronizar catálogo completo como ORC es opt-in, anuncia retiradas y se ejecuta en transacción, bloqueándose ante filas inválidas. Vendedor sigue de solo lectura. No se importó nada en la base real ni se tocó el código público/SEO/ORC. Detalle y evidencia: `docs/admin-orc-parity-20261028/README.md`. Se corrigen la guía y plantilla previas, que presentaban incorrectamente toda importación de BRAKSY como sincronización.

---

## Actualización vigente · 28/10/2026: correcciones verificadas

El usuario autorizó corregir fallos reales después de consultar Engram, excluyendo expresamente SEO, indexación y sitemap. BRAKSY y ORC son independientes y ORC queda fuera de alcance. Producción vigente: https://braksyrepuestos.com/ y /admin/login; accesos antiguos no locales por :8081 redirigen al dominio HTTPS.

Se publicaron enlaces de producto en WhatsApp, carga local de fotos en Crear/Editar producto reutilizando el almacén de imágenes existente, búsqueda por ficha de compatibilidad y conteos públicos coherentes. Los 20 registros se conservan; tres piezas de frenos se despublicaron, se corrigieron clasificaciones puntuales y se crearon Embrague, Caja de cambios y Diferencial sin activar productos antes inactivos. La personalización, Gmail y GA4 ya funcionaban; no rehacerlos por las limitaciones de la auditoría anterior. El mapa de Ate conserva su carácter referencial. Backups diarios completos y privados en /var/backups/brasky/daily con timer systemd y restauración de prueba verificada; falta destino externo.

Entrega, evidencia y pendientes: `docs/verified-fixes-20261028/README.md`, guía breve y plantilla XLSX en la misma carpeta. Hashes de SEO/robots/sitemap y configuraciones ORC conservados. Esta actualización prevalece sobre los datos operativos históricos de las secciones siguientes.

---

# Handoff · Página pública BRAKSY (clon de Funcar)

> Este archivo es el punto de entrada para cualquier IA o persona que retome el proyecto.
> Última actualización: 25/10/2026 (America/Lima).

## Actualización vigente · 25/10/2026

**Marcas originales:** franja de 8 logos en `frontend/public/brands/*.svg` (Hyundai, Toyota, Isuzu, JAC, Foton, JMC, Hino, Nissan), vectores limpios de 2–7 KB con color oficial. En escritorio entran los 8 en una fila; tablet 4×2; móvil 3–3–2 centrado. Sin recorte vertical, sin scroll oculto y con hover que devuelve el color de marca (solo en dispositivos con puntero). Aparecen en cascada de 75 ms al entrar en pantalla.

**Animaciones de Inicio:** solo las imágenes se animan al bajar (zoom 1.045→1 + fade, 0.5–0.75 s, escalonado de 55 ms); el texto permanece estático. Aplica a fotos de producto, categorías, galería, envíos y logos de marcas, una sola vez y solo en Inicio (`useScrollReveal` + `[data-reveal]`). El hero avanza solo cada 5 s moviendo únicamente la imagen desde la derecha (0.52 s, `pf-hero-enter`); la tarjeta de texto no se desplaza, solo cambia el CTA. Se pausa al pasar el mouse o enfocar y respeta `prefers-reduced-motion`. Verificado en producción: http://173.249.205.5:8081/.

**Empresa y tarjetas:** párrafo de «La empresa» centrado debajo del título con márgenes auto específicos; productos en Inicio/Catálogo muestran contorno rojo y botón de cotización rojo al hover/foco, sin saltos de tamaño y con botón visible en táctil. Evidencia: `docs/shipping-map-hover/`.

**Hero, corrección vigente:** el usuario rechazó el logo dentro del banner y el texto «BRAKSYREPUESTO!». Los tres banners ahora usan como título grande «Repuestos para transporte liviano y pesado» y debajo «Coreanos • Japoneses • Chinos». No se muestra el logo en hero; el logo del header y archivo SVG permanecen. Esta indicación sustituye la anterior. Evidencia: `docs/shipping-map-hover/hero-*.png`.

**Envíos, composición vigente:** imagen nueva `frontend/public/images/editorial/envios-peru.webp` (mapa del Perú, rutas rojas, camión, avión y paquetes) a la izquierda; título, descripción y tres beneficios con iconos rojos a la derecha. Móvil apilado. Sustituye el diseño anterior con foto de embalaje y cuatro pasos. Mantiene coordinación de agencia/costo/plazo sin promesas de entrega no confirmadas.

**Contacto compacto, última corrección:** texto y mapa ahora están unidos en una sola superficie neutra de hasta1120px, sin espacio entre columnas, con CTA «Coordinar visita» y enlace Maps discreto. En móvil se apilan con bordes alineados y sin margen entre partes. Corregida la doble aplicación de padding del contenedor móvil. Detalle y capturas en `docs/contact-compact/`.

Esta corrección solicitada por el usuario tiene prioridad sobre las capturas y decisiones de imagen anteriores:

**Ajuste posterior:** el bloque Contacto ahora muestra un mapa real de Google Maps de Ate como zona referencial, con CTA para pedir ubicación exacta por WhatsApp. Súper categorías usa tres tarjetas cuadradas iguales de 320×320 px en escritorio y 300×300 px en móvil, en tira desplazable. Esta elección explícita sustituye los tamaños desiguales anteriores. Evidencias: `docs/map-categories/`.

- Se mantuvo la estructura Funcar, Exo y paleta del logo, pero se retiró el predominio azul en imágenes, categorías, envíos, contacto y banner del catálogo. Fondos blancos y grises; azul y rojo como acentos, cabecera y footer.
- Se generaron **24 imágenes**: 17 tipos de repuestos distintos, 3 composiciones de escritorio, 3 versiones verticales móviles y una ilustración de envíos nacionales. Archivos WebP en `frontend/public/images/catalog-reference/` y `frontend/public/images/editorial/`. Son **referenciales**, no fotografías de stock real ni prueba de compatibilidad.
- `frontend/src/components/public/productMedia.js` reemplaza únicamente las cuatro imágenes demo por nombre exacto de pieza. Fotos reales futuras tienen prioridad. Selección compartida por tarjeta, ficha y `functions/seo-html.js`; no se modificó la base de datos ni el admin.
- El usuario confirmó **WhatsApp +51 960 268 264**. Configurado mediante `VITE_CONTACT_PHONE` en `.env.local`, sin cambiar otras variables. Cotizaciones incluyen nombre, código y marca.
- Se reemplazaron los mapas ficticios y las fotos con cajas ORC por imágenes temáticas referenciales. Se retiraron años, número de tiendas y tiempos pendientes de confirmar.
- Service worker **brasky-v3**.
- Referencia revisada con **REA MCP 6.7.0** por stdio: escenarios en Inicio y Catálogo a 1440 px, Inicio móvil a 390 px; evidencia y capturas completas en `docs/public-refresh/`.
- Validaciones: build, ESLint público; Inicio/Catálogo/Ficha a 1440/1000/390 sin imágenes rotas, overflow ni errores JS; 17 imágenes únicas; prioridad de fotos reales; paginación 12+5; filtro Motor; CTA móvil visible y acceso admin separado. Hashes de estilos privados intactos.
- Documentación, prompts y evidencias: `docs/public-refresh/README.md`, `generated-assets.json`, `visual-review.json`, `interactions.json`, `media-validation.json`, `production-review.json` y capturas `production-*.png`.

Pendiente: dirección exacta/correo/Maps y datos comerciales si se desean publicar; sustituir ilustraciones por fotos reales. El catálogo conserva los 17 datos demo existentes, sin precios ni stock inventados.

## Qué se hizo

La página pública de BRAKSY (Inicio, Catálogo y Ficha de producto) se rediseñó como **clon visual de https://funcar.pe/**, usando la paleta del logo BRAKSY y las imágenes del proyecto.

No es una propuesta editorial libre. Se replicaron las medidas, la tipografía, el ritmo, las tarjetas, los carruseles, la colección, el footer y el responsive de la referencia.

El **panel administrativo no se rediseñó**.

## Estado

- **Producción:** http://173.249.205.5:8081/
- **Catálogo:** http://173.249.205.5:8081/repuestos
- **Ficha de ejemplo:** http://173.249.205.5:8081/repuestos/motor/hyundai/filtro-de-aceite-1
- **Admin:** http://173.249.205.5:8081/admin/login
- **Código:** `/root/proyectos/Brasky/frontend`
- **Deploy:** `cd /root/proyectos/Brasky/frontend && npm run deploy:prod`

Verificado en producción: home/catálogo/ficha sin errores de consola, admin con login real en tema claro y oscuro, redirects 301 de las páginas retiradas.

## Reglas que no se deben romper

1. **No tocar el admin** (`portal-shell.css`, `admincn.css`, rutas privadas).
2. **No inventar precios, carrito, reseñas, descuentos ni stock.** El catálogo no tiene precios ni stock real: se usa **código + “Consultar precio”** y **“Cotizar +”** por WhatsApp.
3. **Solo la paleta del logo:** `#0B3D91`, `#125BC9`, `#D71920`, `#C9CDD1`, `#5E6066` y blanco.
4. **Menú público solo con Inicio y Catálogo.** Envíos y Empresa viven como anclas en Inicio (`#envios`, `#empresa`).
5. Mantener los redirects de `/nosotros`, `/envios-provincias`, `/contacto`, `/productos` y `/catalogo`.
6. Mantener el CSS público aislado bajo `.pf-site` y la superficie pública clara.
7. No usar imágenes ni precios de Funcar. Usar imágenes propias de BRAKSY.
8. Si se reemplaza una imagen conservando la misma URL, subir `CACHE_NAME` del service worker.

## Arquitectura rápida

- **Tipografía:** Exo variable (`@fontsource-variable/exo`), base 15/26. No Poppins.
- **Contenedor:** 1600 px, gutter 40 px (24 px móvil).
- **Header:** anuncio 38 px + header 77 px (63 px móvil).
- **Hero:** 33.333vw = 533 px a 1600, 480 px a 1440; 546 px en móvil. 3 slides de 8 s.
- **Home:** cards de 348×440 a 1600 (308 a 1440), 4 por fila; 3 tarjetas se centran.
- **Catálogo:** sidebar 265 px + gap 40; grid de 3 columnas; cards 389×440 a 1600 (335.7 a 1440).
- **Categorías:** tres tarjetas iguales de 320×320 px en escritorio y 300×300 px en móvil.
- **Galería:** horizontal 720 + 478 + 478 px, alto 530.
- **Footer:** 549 px.

## Archivos clave

- `frontend/src/styles/public-funcar.css` — sistema visual completo y responsive.
- `frontend/src/components/public/` — shell, header, footer, hero, tarjetas, carrusel, categorías, empresa, envíos, SEO, contacto, features, iconos.
- `frontend/src/pages/Public/Inicio/Inicio.jsx` — home.
- `frontend/src/pages/Public/Productos/Productos.jsx` — catálogo tipo colección.
- `frontend/src/pages/Public/ProductoDetalle/ProductoDetalle.jsx` — ficha.
- `frontend/src/routes/index.jsx` — rutas y redirects.
- `frontend/src/theme/surface.js` — superficie pública clara / admin claro-oscuro.
- `frontend/functions/seo-html.js` y `sitemap.js` — prerender y sitemap.
- `frontend/deploy/nginx-brasky.conf` — redirects 301.
- `frontend/public/images/editorial/*.webp` — banners de escritorio y móvil e imágenes temáticas.
- `frontend/public/images/catalog-reference/*.webp` — 17 tipos de repuestos con fondo blanco.
- `frontend/src/components/public/productMedia.js` — selección de imágenes públicas y prioridad de fotos reales.

## Pendientes reales

1. **Contacto:** WhatsApp ya configurado con +51 960 268 264. Faltan correo, dirección exacta y URLs de Google Maps.
2. **Fotografía real:** los 17 productos demo tienen 17 imágenes distintas generadas y marcadas como referenciales. Cargar fotografías reales por referencia cuando estén disponibles; se priorizarán automáticamente.
3. **Empresa:** publicar fotos auténticas del almacén cuando existan. La galería actual es temática y se identifica como referencial, sin fotos con cajas ORC.
4. **Datos comerciales:** confirmar año de fundación, locales, horarios, agencias y plazos antes de publicarlos. Las fechas y tiempos no confirmados se retiraron.
5. Al reemplazar recursos con igual URL, incrementar el service worker; versión actual `brasky-v3`.

## Cómo pedirle a otra IA que continúe

### Si la IA tiene Engram

Copia y pega:

> Trabajas en `/root/proyectos/Brasky`. Antes de tocar código, lee en Engram el proyecto `brasky` y estas observaciones globales: `handoff/brasky-public-funcar-clone`, `recipe/brasky-public-funcar-clone`, `state/brasky-public-funcar-clone` y `handoff/brasky-ai-prompt`. Luego lee `/root/proyectos/Brasky/HANDOFF.md`. La página pública ya es un clon de Funcar; no toques el admin, no inventes precios/stock y mantén la paleta. Continúa desde los pendientes.

### Si la IA no tiene Engram

Copia y pega:

> Trabajas en `/root/proyectos/Brasky`. Lee primero `/root/proyectos/Brasky/HANDOFF.md` y luego `frontend/src/styles/public-funcar.css`, `frontend/src/components/public/`, `frontend/src/pages/Public/Inicio/Inicio.jsx`, `frontend/src/pages/Public/Productos/Productos.jsx` y `frontend/src/pages/Public/ProductoDetalle/ProductoDetalle.jsx`. La página pública ya está rediseñada como clon de funcar.pe con la paleta de BRAKSY. No rediseñes desde cero, no toques el admin y no inventes precios ni stock. Revisa el estado en http://173.249.205.5:8081 y continúa con los pendientes del handoff.

## Memoria Engram

Proyecto: `brasky` (global).

- `handoff/brasky-public-funcar-clone` — brief maestro.
- `recipe/brasky-public-funcar-clone` — receta de replicación paso a paso.
- `state/brasky-public-funcar-clone` — estado desplegado, métricas y pendientes.
- `handoff/brasky-ai-prompt` — este mismo traspaso en formato prompt.

Búsqueda rápida: `BRAKSY clon Funcar`.

---

**No guardar credenciales en este archivo ni en Engram.** Las credenciales reales viven en las notas privadas del usuario.
