# Imagen de envíos y espacios del inicio

Corrección solicitada el 7 de noviembre de 2026 sobre la versión del Word.

- Imagen de envíos mayor por defecto: columnas 60/40, separación de48px y marco3:2; `object-fit: contain` mantiene completa cualquier imagen nueva del administrador.
- A1784px, la imagen pasa de768.6×512.4 a883.2×588.8px:15% más por eje y32% más de área.
- En pantallas menores de1200px, imagen y contenido se apilan. En móvil, la imagen conserva16px de margen lateral y el texto24px.
- Se elimina el pie público de envíos, el texto predeterminado y el campo correspondiente en Personalización. Se mantiene la descripción alternativa accesible y la compatibilidad del contenido almacenado.
- Se aumentan moderadamente los espacios desde Empresa: separación entre etiqueta/título, título/descripción, párrafos, galería, pasos, beneficios, información y contacto.
- Los márgenes de texto tienen especificidad suficiente para conservarse con independencia del orden de carga de las hojas CSS.

## Verificación

ESLint y escaneo de layout aprobados. Playwright revisa diez tamaños:320,390,768,999,1000,1100,1199,1280,1440 y1784px. Se miden márgenes, proporción del marco y ausencia de desbordamientos. Axe no encuentra infracciones en los bloques incluidos y no hay errores JavaScript.

Se simulan en lectura dos reemplazos de la imagen desde ajustes públicos, uno horizontal y otro vertical: ambos mantienen el mismo marco grande y no muestran el pie, incluso si el contenido almacenado aún trae el texto anterior. La imagen guardada del sitio permanece intacta.

`local-review.json` y `production-review.json` registran la comprobación. Las capturas con prefijo `production-` corresponden al dominio público. `cambios.diff` conserva el cambio respecto al comienzo de esta corrección.

Publicado con `npm run deploy:prod`: cliente y renderizado público compilados, Nginx válido y API comprobada. La verificación completa pasó también en https://braksyrepuestos.com/. El script existente de Personalización se actualizó para comprobar la descripción alternativa y la ausencia de pie; su integración con escritura sigue reservada al entorno aislado documentado.
