# Google Analytics y Tag Manager públicos

Google Analytics GA4 ya está instalado directamente en el head con el ID
proporcionado por el usuario: `G-2QRYTL6EXY`. La solicitud actual de
instalar gtag.js reemplaza la decisión anterior de diferir GA4.

Se usa `gtag('config', 'G-2QRYTL6EXY')` una vez por documento. La medición
mejorada de este flujo ya registra cambios del historial de React Router:
no se añadieron page_view manuales que dupliquen esas visitas.
Los eventos `braksy_page_view` siguen disponibles en dataLayer como contexto;
no se han vinculado a una segunda etiqueta GA4 en GTM.

Verificado sobre producción: Inicio → Catálogo → ficha → Catálogo envían
cuatro page_view para este ID con respuestas204 de Google, ubicaciones,
títulos y referencias correctos. Las rutas privadas no contienen ninguno
de los fragmentos de Google y no envían visitas.

Mantener un único propietario de GA4: la etiqueta directa. No publicar en
paralelo una etiqueta GTM que vuelva a configurar o emitir page_view para
este mismo ID. El contenedor GTM sigue instalado y su versión publicada
continúa sin etiquetas al momento de esta verificación.

Contenedor del usuario: `GTM-KKMQM4LD`, instalado y publicado en
https://braksyrepuestos.com/. Script al inicio del head, después del charset;
noscript inmediatamente después de abrir body.

La versión pública del contenedor respondió200 y actualmente tiene
`tags: []`, `predicates: []`, `rules: []`. La medición GA4 procede de gtag.js.

## Navegación React

La web prepara un evento `braksy_page_view` en `dataLayer` por cada URL
pública visitada: `page_location`, `page_path`, `page_title`, `page_referrer`.
No duplica eventos por renders de React o cambios solo de ancla.
Las fichas esperan los datos y la URL canónica antes de emitir el evento.

`useDocumentMeta` emite los eventos usando el título de la página y la
ubicación de React Router. Solo las páginas públicas usan este hook.
El código descarta rutas admin/vendedor/login y referencias privadas.

Vite genera `private-index.html` eliminando los fragmentos de GTM y gtag.js.
Nginx lo sirve internamente para admin/vendedor/login. El fragmento del
head también comprueba la ruta para no cargar GTM en una entrada privada
servida desde el fallback offline del service worker.

## Ubicación del ID y reportes

ID de medición: Google Analytics → Administrar → Flujos de datos →
flujo web de braksyrepuestos.com → ID de medición (`G-…`).

Reportes: Google Analytics → Informes → Tiempo real.
No se publicaron etiquetas ni se accedió a la cuenta Google del usuario.
El ID de medición se copió del fragmento suministrado por el usuario.

## Clics en WhatsApp

Publicado el evento GA4 `whatsapp_click` para cualquier enlace público de
WhatsApp: wa.me, whatsapp.com y sus subdominios, y protocolo whatsapp:.
Un listener delegado en document cubre también enlaces insertados por
React, menús móviles y cambios de página sin recarga.

Se emite una vez por clic válido (incluido teclado o botón central),
excluyendo clics cancelados, botón derecho, enlaces a otros dominios y
rutas privadas. No retrasa ni cambia la navegación. La instalación es
idempotente y se limpia en HMR.

Parámetros: `button_location`, `button_text`, `link_domain`, `page_location`
y `page_title`; destino explícito G-2QRYTL6EXY. No copia el teléfono ni el
mensaje de la URL de WhatsApp. El evento mide la apertura mediante clic.

Ubicaciones: header, floating_button, footer, product_card, product_detail,
mobile_menu, catalog_filters, shipping, contact, catalog_empty, other.

En la pantalla del usuario de crear evento en Analytics:

1. Nombre exacto `whatsapp_click`.
2. Activar Marcar como evento clave si se quiere medir como objetivo.
3. Elegir Crear con código: el código del sitio ya está instalado.
4. Si pide método de recuento, Una vez por evento cuenta cada clic.
5. Guardar/Crear.

Verificar primero en Tiempo real. En el informe Eventos, Recuento de
eventos indica clics y Total de usuarios indica usuarios medidos.
Para comparar ubicaciones en informes, registrar una dimensión personalizada:
Administrar → Definiciones personalizadas → Crear dimensión personalizada;
nombre Ubicación de WhatsApp, alcance Evento, parámetro `button_location`.
Otra dimensión opcional: Botón de WhatsApp, alcance Evento, `button_text`.
Después usar estas dimensiones en Explorar filtrando event_name=whatsapp_click.
El registro de dimensiones y de evento clave requiere acción en la cuenta
Google del usuario; no se realizó desde este chat.

## Validación

`node scripts/verify-public-analytics.mjs` verifica sobre producción:
GTM200 y una sola carga; Inicio → Catálogo → ficha → Catálogo con URL,
título y referencia correctos; anclas sin duplicados; admin, recuperación
y vendedor sin GTM; fallback noscript solo público; sin errores JS.
Resultado en `verification.json`.
Build, ESLint de archivos modificados y Nginx correctos.

`node scripts/verify-public-ga4.mjs` verifica además envíos reales a GA4
(estado204), cuatro page_view para las cuatro vistas, referencias/títulos,
una carga/configuración y ausencia de Analytics en rutas privadas.
Resultado en `ga4-verification.json`. No almacena cookies ni client IDs.

`node scripts/verify-whatsapp-analytics.mjs`: nueve clics reales de UI en
cabecera, flotante, footer (teclado), envíos, contacto, Cotizar+, filtros,
ficha y menú móvil. Nueve envíos aceptados por Google con204, uno por clic;
comprobaciones negativas y privado sin eventos; sin erroresJS.
Se cancelan las navegaciones externas después del listener para no abrir
WhatsApp durante la prueba. Resultado en `whatsapp-verification.json`.

Referencias oficiales:
- https://support.google.com/tagmanager/answer/14847097
- https://developers.google.com/analytics/devguides/collection/ga4/measure-spa-gtm
- https://support.google.com/analytics/answer/12270356
