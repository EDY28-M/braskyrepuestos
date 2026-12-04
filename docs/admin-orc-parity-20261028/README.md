# Búsqueda e importación administrativa: ORC y BRAKSY

Petición del 28/10/2026: comparar ORC como referencia y completar únicamente búsqueda de productos e importación Excel en el administrador de BRAKSY. Los proyectos y sus bases permanecen separados. ORC se consultó sin modificarlo. No se cambió el catálogo público, SEO ni sitemap.

| Función observada en ORC | Estado previo de BRAKSY | Resultado |
| --- | --- | --- |
| Buscar por código, código comercial, producto, descripción, ficha, marca y categoría, combinando palabras | Ya presente en el listado | Se conserva; el buscador global privado también incluye ahora descripción y ficha |
| Mostrar filas técnicas que coinciden con la búsqueda | Ya presente | Coincidencias privadas normalizadas para búsquedas sin tildes y datos Unicode escapados |
| Leer XLSX/XLS, mapear columnas, revisar filas, paginar, filtrar errores y descargarlos | Ya presente | Se conserva el asistente y su diseño; se corrige el mapeo de código/comercial y nombre/marca cuando cambian de orden |
| Leer Activo y Destacado | Activo presente; Destacado faltaba en contrato/servidor y selector | Destacado disponible de principio a fin; si faltan estas columnas se conserva la publicación existente |
| Actualizar por código conservando las fotos existentes | BRAKSY podía reemplazarlas con URLs del Excel | Las fotos existentes se conservan, incluso si el archivo contiene otras URLs; las nuevas piezas sí pueden incorporar imágenes |
| Crear marcas y categorías nuevas | Servidor lo admitía; la vista previa las marcaba como error | La vista previa anuncia su creación y permite importarlas |
| Excluir filas incompletas o anuladas sin inventar campos | El servidor generaba código comercial IMP- si faltaba | Se exigen las cinco columnas obligatorias y se omiten filas incompletas/anuladas con reporte |
| Sincronizar catálogo completo y retirar ausentes/huérfanos | Faltaba en BRAKSY | Modo opcional explícito con recuento previo de productos que se retirarían |
| Duplicados y resultado de importación | Parcial | Se reportan duplicados y conflictos de código comercial; los contadores de filas omitidas no se duplican |

## Cómo usarlo

1. En Productos, selecciona Importar y elige un archivo XLSX o XLS. Se lee la primera hoja.
2. Revisa el mapeo. Código, Código comercial, Producto, Marca y Categoría son obligatorios. Destacado es opcional.
3. En la revisión, **Agregar y actualizar productos** es el modo predeterminado. Conserva productos que no aparecen en el archivo.
4. **Sincronizar catálogo completo como ORC** retira productos que no aparecen en el Excel y elimina marcas/categorías que queden sin productos. El asistente muestra cuántos productos se retirarían. Para ese modo usa el archivo completo y corrige todas las filas con errores.
5. Revisa el resultado: nuevos, actualizados, omitidos, duplicados y retirados. Las fotos de las piezas existentes se gestionan en Editar producto; la importación las conserva.

La sincronización se ejecuta en una transacción. Si hay filas inválidas o falla el guardado, no se aplican cambios parciales ni retiradas. Las importaciones ordinarias pueden guardar filas válidas y reportar las rechazadas. El rol vendedor de BRAKSY conserva sus permisos de lectura; no se copió el permiso de importación que ORC concede a su vendedor. Se mantienen los límites de BRAKSY de 32 MB y 10 000 filas.

## Validación

- Compilación .NET sin errores ni advertencias y ESLint de los archivos modificados.
- 21 pruebas unitarias correctas.
- Pruebas reales con la API .NET y navegador contra una base restaurada aislada: XLSX, XLS, mapeo de columnas reordenadas, creación de entidades, actualización por código, fotos, flags, errores, duplicados, colisiones y permisos.
- Sincronización JSON y Excel con retirada de ausentes y huérfanos; prueba de reversión completa ante filas inválidas. Esas operaciones se ejecutaron únicamente en la copia de prueba.
- Búsqueda del listado y buscador global por ficha, tildes y códigos; vista móvil a 320/390 y escritorio a 1440 px.
- La comprobación final de producción solo consulta datos y abre la vista previa; no importa archivos ni modifica registros reales.

Evidencia: `integration.json`, capturas `import-preview-*.png`, registros de despliegue y comprobación de archivos/datos protegidos. Antes del trabajo se generó un respaldo completo. La anterior guía que presentaba toda importación como sincronización se corrige: ahora la sincronización existe como opción explícita.
