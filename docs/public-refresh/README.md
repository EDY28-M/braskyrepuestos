# Actualización pública BRAKSY · 24/10/2026

Se conserva el sistema de Funcar: Exo, contenedor de 1600 px, tarjetas, carruseles, filtros y navegación Inicio/Catálogo. La instrucción nueva corrige el predominio azul y las cuatro imágenes demo repetidas.

## Resultado

- 17 imágenes distintas de repuestos, creadas con la herramienta incorporada `image_gen`: fondo blanco, luz de estudio, metal y caucho realistas, sin texto ni marcas ficticias.
- 3 composiciones para escritorio y 3 variantes verticales generadas por separado para móvil. Total: 23 imágenes. Prompts y rutas en `generated-assets.json`.
- Productos en `frontend/public/images/catalog-reference/`; banners en `frontend/public/images/editorial/`.
- `productMedia.js` sustituye exclusivamente las cuatro fotos demo conocidas según el tipo exacto de pieza. Las fotos reales cargadas después tienen prioridad. Sin coincidencia, no asigna una pieza ajena. La selección se comparte entre tarjeta, ficha y SEO HTML.
- Las imágenes están identificadas como referenciales. No prueban compatibilidad ni disponibilidad.
- Categorías con piezas correspondientes; envíos y contacto en blanco/gris, sin mapas ficticios. Cabecera y footer conservan el azul del logo y acciones en rojo.
- WhatsApp confirmado por el usuario: +51 960 268 264. Enlaces de cotización con producto, código y marca.
- Retirados el año de fundación, número de tiendas y plazos de transporte que estaban pendientes de confirmar. Sin cambios en productos, precios, stock ni base de datos.
- Service worker `brasky-v3`.

## Referencia REA

Se conectó REA 6.7.0 mediante su MCP stdio con el SDK MCP instalado. Se ejecutó `capture_browser_scenario` en Funcar Inicio y Repuestos a 1440 px, e Inicio a 390 px. Acciones: esperar, cerrar el newsletter y capturar DOM, accesibilidad y screenshot. Los tres registros declaran captura completa y cierre del Chromium propio del proveedor. Evidencia en `rea-*.json` y `funcar-*.png`. No se copiaron precios, fotos ni promociones de Funcar.

## Comprobaciones

- ESLint de componentes públicos, Inicio, Catálogo, Ficha y SEO HTML; build de producción.
- Inicio/Catálogo/Ficha a 1440, 1000 y 390 px: un H1 por página, ninguna imagen fallida, sin desbordamiento horizontal ni errores de JavaScript. `visual-review.json`.
- 17 referencias distintas y HTTP 200; prioridad para fotos reales y producto desconocido sin foto inventada: `media-validation.json`.
- Paginación 12 + 5, filtro Motor, cotización con código, contacto WhatsApp y acceso admin separado: `interactions.json`.
- `portal-shell.css` y `admincn.css` mantienen sus hashes anteriores. No se modificaron fuentes del admin.

## Pendientes

Confirmar dirección exacta, correo y URLs de Maps. Confirmar año, locales, agencias y plazos si se desean publicar. Sustituir progresivamente las ilustraciones por fotografías de cada referencia. Los datos existentes del catálogo siguen siendo de demostración.

## Publicación confirmada

Publicado en http://173.249.205.5:8081/ mediante `npm run deploy:prod` con API real. Nginx y healthchecks correctos. `production-review.json`: Inicio, Catálogo, Ficha y Acceso admin responden HTTP 200 a 1440 y 390 px, sin errores JS ni desbordamientos; estilos públicos ausentes en admin y todos los enlaces de WhatsApp usan el número confirmado. Service worker de producción: `brasky-v3`. Capturas finales: `production-*.png`.
