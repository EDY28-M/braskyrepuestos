# Distribución de Empresa y Contacto

Corrección pedida por el usuario: «reubica y mejora la forma, mantén colores y tipo de texto». Conserva el contenido y las imágenes controladas por Personalización, la tipografía y paleta existentes y los flujos de envío.

Empresa: foto principal junto al bloque de título y párrafos; otras fotos en rejilla inferior. Pie y procesos alineados al mismo ancho1120px. En móvil, texto seguido por imágenes, sin carrusel horizontal. Galería vacía, una foto y seis fotos compatibles.

Contacto: visita, datos y mapa a la izquierda; introducción y formulario agrupados a la derecha.48px entre columnas y36px internos en escritorio; tarjetas alineadas arriba y abajo. A900px y menos, una columna con32px de separación. Botón de envío y nota de privacidad tienen una lectura vertical. Colores, familias de fuente, pesos, tamaños y textos comparados con la publicación anterior y comprobados idénticos.

Validación en `final-review.json`:1440/1000/900/768/390/320px, alineaciones y espacios medidos, WCAG, error sin borrar texto, confirmación/reintento y0/1/6 imágenes. ESLint, detector de layout y build correctos. Capturas finales y de producción en esta carpeta. `production-review.json` documenta la comprobación de la publicación.

Solo cambian CompanySection, ContactSection, el contenedor de QuickContactForm y home-contact.css. Backend y configuración Gmail no se modificaron. Las comprobaciones de estados usaron respuestas interceptadas en el navegador para evitar nuevos correos de prueba. Caché pública y restauración de scroll se conservan. Respaldo de la publicación anterior: `/var/backups/brasky/20261026-home-layout/frontend`.
