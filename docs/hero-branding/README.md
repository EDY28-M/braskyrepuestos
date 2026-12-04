# Hero de marca y logo SVG · 25/10/2026

El usuario pidió en el lado izquierdo de cada banner el logo de BRAKSY y las líneas exactas:

- BRAKSYREPUESTO!
- Repuestos para transporte liviano y pesado
- Coreanos • Japoneses • Chinos

Se incorporó el mismo contenido HTML en las3diapositivas y se conservaron sus destinos de CTA. La presentación ocupa la zona vacía izquierda, sin la tarjeta pequeña anterior. En el banner de envíos, la fotografía ocupa el lado derecho para no interferir con el texto. En móvil se apilan los contenidos y se usa una superficie blanca continua.

`frontend/public/brand/braksy-color.svg`: logo redibujado con27trazados y gradientes en azul/rojo/gris, fondo transparente, B de carretera y letras geométricas. ViewBox872×270. No contiene bitmap, elementos image/text ni fuentes externas. Conserva los PNG previos. Se usa en el hero; logo del header y admin intactos.

Archivos modificados: HeroSlider.jsx, public-funcar.css y nuevo SVG. Generador vectorial nativo en frontend/tmp/public-refresh/create-brand-svg.mjs. Sin dependencias nuevas ni generación raster.

Verificación local: los3banners a1918/1440/1000/390; texto completo, unH1 por vista, logo y fotos cargados, contenido dentro del hero, sin overflow ni erroresJS. SVG validado como XML; hashes de estilos admin intactos. Evidencias hero-*.png, review.json y deploy.log.

Publicación final verificada en http://173.249.205.5:8081/: los3banners a1918/1440/1000/390 pasan las comprobaciones; contenido completo, unH1, sin fotos rotas, overflow ni erroresJavaScript. SVG servido HTTP200 como image/svg+xml,3974bytes. Build, ESLint, Nginx y API correctos. Las capturas hero-*.png son de producción y local-review.json conserva la revisión previa. Los hashes privados siguen intactos.
