# Correcciones verificadas — 28 de octubre de 2026

Solicitud: corregir fallos confirmados después de revisar Engram y el trabajo previo; excluir indexación, sitemap y SEO. BRAKSY y ORC son proyectos independientes.

## Contexto recuperado

La personalización de banners, Empresa, Envíos y logo ya tenía carga de imágenes; Gmail y GA4 ya estaban configurados y validados en sesiones anteriores. La dirección de Ate es referencial por decisión previa del usuario. La ausencia de acceso a una cuenta o de evidencia en una revisión no prueba que una función esté rota. La revisión anterior mezcló esas limitaciones con fallos reales.

## Cambios publicados

- Cotizar en tarjetas y las dos acciones de la ficha incluyen nombre, código y URL individual. Se conservan número, cantidad y medición existentes.
- El editor de productos permite subir PNG/JPG/WebP desde el celular o equipo; reutiliza el servicio autenticado de imágenes ya existente, optimiza a WebP y bloquea guardar durante la carga. Sigue admitiendo enlaces y hasta cuatro fotos.
- La búsqueda pública incluye ficha técnica y compatibilidades.
- Los contadores de categorías públicas cuentan solo productos activos con imagen; las tres tarjetas del inicio usan categorías con productos publicados. Las nuevas categorías vacías siguen disponibles para gestionar y cargar productos.
- Se conservan los 20 registros. Pastillas de freno, Disco de freno y Cilindro de freno quedan despublicados y conservados en el panel. Bomba de agua y Correa de distribución pasan a Motor; Kit de embrague y Rodamiento de caja se clasifican en sus nuevas categorías, conservando su estado inactivo. Se crean Embrague, Caja de cambios y Diferencial sin inventar productos.
- Se retiran referencias a frenos de los textos funcionales y valores por defecto de Empresa/FAQ/categorías; se eliminan promesas de despacho diario y la referencia no confirmada a Puruchuco. La ubicación referencial de Ate, el mapa, pagos e identidad se conservan. El enlace que llegaba a Contacto se llama Consultas y reclamos, para no presentarlo como un libro formal implementado. Los bloques de contenido SEO permanecen sin editar por petición del usuario.
- El puerto antiguo 8081 redirige los accesos no locales a HTTPS (308). Las verificaciones locales del despliegue siguen respondiendo sin redirección. Se reutiliza el mismo socket de nginx para permitir reload sin reiniciar el servicio compartido.
- `brasky-backup.timer` ejecuta la copia diaria a las 03:15 America/Lima, con hasta diez minutos de variación, y conserva siete copias completas. Archivos root-only en `/var/backups/brasky/daily`: SQL, aplicación publicada, archivos mutables, código y configuración de BRAKSY. SHA-256 junto a cada archivo; no incluye credenciales de entorno ni certificados privados. Para migrar se deben proporcionar esas credenciales y certificados por separado.

## Validación

- 17 pruebas unitarias existentes y ESLint de archivos modificados pasaron.
- Build .NET y Vite y despliegues completados; nginx valida la configuración.
- Se restauró una copia real en una base aislada y se comprobaron los recuentos originales (20 productos, 5 categorías, 6 marcas). Sobre esa copia se probaron los ajustes de datos y el CRUD real de productos/marcas/categorías, roles, subida y persistencia de fotos, errores de archivo y búsqueda de compatibilidad. La base y los archivos temporales de prueba se eliminan al cerrar.
- Revisión de producción de solo lectura: login de administrador y vendedor, acceso al panel, categorías, marcas y personalización; catálogo con 14 productos públicos; enlaces WhatsApp; formulario a 320/390/1440 px. La prueba no envía mensajes ni modifica productos reales.
- `protected-files.json` compara hashes de index.html, funciones y contenido SEO, robots, sitemap y las configuraciones nginx de ORC con el estado anterior.
- `preserved-behavior.json` confirma que se conservan el seguimiento público, los metadatos de la ficha y el envío de correo.

## Archivos de entrega

- `Plantilla-productos-BRAKSY.xlsx`: primera hoja vacía con columnas compatibles con el sistema, instrucciones y ejemplo separado que no representa productos reales.
- `Guia-panel-BRAKSY.md`: guía breve de operación; no sustituye una capacitación acordada con el cliente.
- `integration.json`, `production.json`, `production-auth.json`, `backup-restore.json`: resultados de comprobación.

## Pendientes que necesitan datos o cuentas

No se inventaron fotografías/compatibilidades reales, horarios, dirección exacta, precios contractuales, renovaciones o condiciones de soporte. La titularidad de cuentas se comprueba en sus respectivos proveedores. Las copias automáticas actuales están en el mismo VPS: falta un destino externo para protección ante pérdida completa del servidor. El trabajo de SEO/indexación/sitemap quedó expresamente fuera del alcance.
