# Productos — Inventario compacto

Mode: Operate.

## Autoridad visual
El usuario eligió «Inventario compacto» en los tres ejemplos interactivos de esta conversación y pidió aplicarlo a Productos conservando funciones y permisos. La referencia está en productos-tres-distribuciones.html (variante Inventario compacto); sustituye únicamente la composición anterior de esta pantalla, no el diseño global del panel.

## Estructura aprobada
Una sola cabecera Productos con recuento real y acciones. Sin tarjeta exterior ni segundo encabezado. Filtros de estado con línea inferior, búsqueda ancha, categoría e importación. Filas de aproximadamente76px en escritorio: imagen54px, nombre y referencias agrupadas, marca y categoría juntas, estado y acciones. Botones de edición y borrado siempre accesibles según permisos.

## Función conservada
Rutas, query search/filter/page, publicaciones, destacados, importación/exportación, eliminación con confirmación, paginación y recientes. Filtro de categoría en query category. Nombre desplegable para descripción y ficha técnica completas. Estados vacíos y error, imágenes faltantes o rotas y modo oscuro usan tokens existentes.

## Adaptación
Móvil apila barra de herramientas y agrupa marca, categoría y estado con el nombre; la tabla normal no requiere desplazamiento horizontal. Publicar conserva sus controles en un contenedor desplazable cuando faltan columnas. El shell y su preferencia de sidebar no cambian.

## Numeración
Columna # a la izquierda (nombre accesible Número), antes de la foto, para administrador y vendedor. El usuario rechazó la abreviatura N.º. Continúa entre páginas según el filtro actual; se recalcula al buscar o cambiar el tamaño de página. Reserva 40px en escritorio y 28px en móvil. En móvil el encabezado Repuesto y referencias puede ocupar dos líneas para conservar visibles las acciones. La nota de publicación solo se renderiza en Publicar: las otras pestañas no reservan un hueco vacío entre filtros y tabla.
