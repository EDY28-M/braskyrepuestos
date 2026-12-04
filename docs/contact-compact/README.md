# Contacto compacto · 24/10/2026

El usuario rechazó la separación entre texto y mapa y pidió una composición más bonita y pegada.

Se agruparon en una sola superficie gris clara de1120pxmáximo, esquinas16px, columnas sin gap y padding36px solo en el texto. WhatsApp es la acción principal («Coordinar visita»), con Maps como enlace secundario. Título dividido de forma intencional en dos líneas. Mapa real de Ate, controles/atribución visibles y fullscreen permitido; ubicación sigue marcada como referencial.

En móvil: tarjeta342px a viewport390, padding24px solo en la copia, mapa alineado con sus bordes y sin separación vertical. Se aumentó la especificidad de `.pf-contact__grid.pf-container` para impedir que el gutter móvil global introduzca un segundo margen.

Solo ContactSection.jsx y public-funcar.css. Admin y categorías intactos. ESLint correcto; despliegue en deploy.log. Capturas y geometrías en contact-*.png y review.json.

Producción confirmada a1440/390: gap0 en ambos tamaños, bordes coincidentes en la unión, sin overflow ni erroresJavaScript. Estilos privados conservan sus hashes. Capturas finales de la URL publicada http://173.249.205.5:8081/.
