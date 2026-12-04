# Espaciado de Envíos · 24/10/2026

Pedido: subir título «De Ate a tu taller. Tú eliges el destino», párrafo y fotografía, con separación entre ellos.

El reset `.pf-site p` y `.pf-site figure` anulaba los margin-top de clases simples. Se corrigió únicamente Envíos con `.pf-site .pf-shipping__lead` y `.pf-site .pf-shipping__photo`. Columna alineada arriba y padding superior32px en escritorio/16px en móvil. Separaciones14px título-párrafo y20px párrafo-foto; móvil8px y12px.

A1440, título pasa de85.5a32px, párrafo167.5a128px y foto219.5a200px desde el inicio de la sección. A390 los objetivos finales son16px,70px y142px respectivamente, con foto4px más arriba y márgenes reales.

Solo frontend/src/styles/public-funcar.css. Sin cambios en textos, imágenes, categorías, contacto ni admin. Hashes privados intactos. Evidencias y publicación en esta carpeta.

Validación final en producción a1440/390: separaciones14/20px y8/12px respectivamente, coordenadas del título/párrafo/imagen32/128/200px y16/70/142px desde el borde superior de la sección. Sin overflow ni erroresJavaScript. Build, Nginx y healthchecks correctos. Capturas envios-*.png de la versión publicada.
