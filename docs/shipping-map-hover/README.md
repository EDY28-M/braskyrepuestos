# Envíos, empresa, tarjetas y titular del hero · 25/10/2026

Se completa el trabajo interrumpido con cuatro resultados:

- Ilustración propia de envíos inspirada en la referencia: Perú, rutas rojas, camión, avión y paquetes, sin logos de agencias ni promesas nuevas. Creada con image_gen integrado, WebP1200×800,73KB en frontend/public/images/editorial/envios-peru.webp; prompt y origen en generated-image.json. Imagen a izquierda y título/copy/3beneficios con iconos rojos a derecha; móvil apilado. Este diseño sustituye la foto previa de preparación y la lista de4pasos.
- La descripción de La empresa se centra realmente bajo el título. El reset de p anulaba margin:auto; la regla específica .pf-company .pf-section-head__desc lo corrige sin afectar otros bloques.
- Tarjetas de productos de Inicio/Catálogo: contorno2pxrojo y CTA rojo al hover o foco. Borde reservado para evitar saltos, botones visibles en táctil, sin carrito ni precios/stock inventados.
- Última corrección del usuario en el hero: sin logo dentro del banner y sin BRAKSYREPUESTO. «Repuestos para transporte liviano y pesado» pasa a titular grande, acompañado por «Coreanos • Japoneses • Chinos». Los3banners se adaptan a móvil. Logo del header intacto; SVG conservado como archivo, sin mostrarse en el hero.

Archivos: HeroSlider.jsx, ShippingSection.jsx, public-funcar.css y nueva imagen. Capturas/evidencia en review.json, hero-review.json y archivos PNG de esta carpeta. Build/deploy en deploy.log. No se modificó el admin.

## Validación final en producción

Publicado en http://173.249.205.5:8081/. Build y ESLint correctos, Nginx y API saludables. En1440/1000/390, la descripción de empresa tiene error de centrado0px y la ilustración carga. Inicio/Catálogo muestran borde y botón rojos en hover/foco, sin saltos de tamaño ni overflow/erroresJavaScript. El botón de envíos se ajustó para que su texto quepa en móvil. Los3banners tienen unH1, sin logo ni título de marca y con el titular grande correcto. Hashes privados intactos. Capturas y JSON son de la publicación final; local-*.json conserva la revisión previa.

[Imagen WebP](/root/proyectos/Brasky/frontend/public/images/editorial/envios-peru.webp) · [Prompt completo y origen](/root/proyectos/Brasky/docs/shipping-map-hover/generated-image.json)
