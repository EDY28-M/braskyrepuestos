# Mapa de Ate y categorías iguales · 24/10/2026

Pedido explícito del usuario: reemplazar la fotografía de Contacto por un mapa de cualquier zona en Ate y agrandar las tres categorías al mismo tamaño.

- ContactSection.jsx muestra Google Maps de Ate sin clave. Se identifica como mapa referencial y conserva el pedido de dirección exacta por WhatsApp. Una configuración futura mapEmbedUrl/mapUrl reemplaza la referencia automáticamente. El mapa conserva sus controles y atribución visibles.
- public-funcar.css elimina las excepciones de la primera categoría: todas son cuadradas, 320px de lado en escritorio y 300px en móvil, con las mismas áreas de imagen y texto. Tira desplazable en móvil.
- Validación visual a 1440 y390: las3tarjetas tienen las mismas medidas; mapa cargado con carreteras y controles; sin overflow ni errores JS. Capturas y review.json en esta carpeta. Admin no modificado, hashes privados intactos.
- Publicación: npm run deploy:prod; registro en deploy.log.

Verificado también en producción http://173.249.205.5:8081/ a 1440 y 390 px: tamaños exactos 320×320 y 300×300, mapa visible, sin overflow ni errores JavaScript. Las capturas de esta carpeta son de la publicación final.
