# Completar Google Search Console de BRAKSY

## Estado confirmado

El usuario creó y mostró la propiedad de tipo **Dominio** `braksyrepuestos.com` (`sc-domain:braksyrepuestos.com`). El DNS público contiene el TXT de verificación de Google. No hace falta crear otra propiedad de prefijo de URL ni instalar otra etiqueta para verificar esta propiedad.

El usuario confirmó después el envío de `https://braksyrepuestos.com/sitemap.xml` con estado **Correcto / Se ha enviado**. Los informes de la consola todavía estaban procesándose en su captura. El envío quedó confirmado por el usuario; no se ha comprobado desde una sesión autenticada de esta herramienta. No implica que todas las páginas ya estén indexadas.

## Incidencia posterior: lectura parcial del índice

**Resuelta el 28/10/2026 a las 19:00 (Lima):** el usuario reenvíó directamente el mapa de categorías y confirmó **Correcto**. El registro del VPS confirma un Googlebot real, verificado por DNS inverso y directo, que obtuvo `/sitemap-categories.xml` con **HTTP 200** en **0,021 s**. Evidencia: `sitemap-google-retry.json`. No se cambió el XML ni el catálogo; la causa del intento anterior no quedó confirmada. Los apartados siguientes conservan el historial del diagnóstico.

Una captura posterior muestra el índice procesado, `sitemap-products.xml` **Correcto** con 14 URLs y `sitemap-categories.xml` **No se ha podido obtener**, sin fecha de lectura. El estado «enviado» del índice no confirma la lectura de todos sus mapas hijos.

En el VPS, 18 comprobaciones HTTPS de los tres mapas dieron HTTP 200, XML válido y contenido idéntico para navegadores/Googlebot/InspectionTool, con y sin gzip. El fallo no se ha reproducido. No hay evidencia suficiente para atribuirlo a una causa temporal concreta. Se añadió un registro exclusivo de BRAKSY para robots y sitemaps en `/var/log/nginx/brasky-crawl.log`; no se cambió el XML, URLs ni datos del catálogo.

El reenvío directo de `https://braksyrepuestos.com/sitemap-categories.xml` quedó confirmado Correcto por el usuario y por el acceso real de Googlebot. Si en otra ocasión vuelve a fallar, ejecutar **Inspección de URLs → Probar URL publicada** sobre esa URL y revisar **Obtención de página** y **¿Se permite el rastreo?**. Esa prueba y el registro del servidor permitirán distinguir un fallo de conexión de un estado anterior de la consola. Referencia: [diagnóstico oficial de errores al obtener sitemaps](https://support.google.com/webmasters/answer/7451001).

## Consulta del estado y comprobaciones desde esa cuenta

1. El sitemap ya está enviado. Para consultar su estado, abre [Sitemaps de BRAKSY](https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Abraksyrepuestos.com).
2. Para referencia futura, en **Añadir un sitemap** se usa la URL completa `https://braksyrepuestos.com/sitemap.xml` y se pulsa **Enviar**. En una propiedad de dominio se incluye protocolo y dominio completos; no es necesario repetir el envío si está Correcto.
3. Comprueba el estado **Correcto**. El índice enlaza automáticamente los mapas de productos y categorías/marcas; no hace falta enviar los mapas hijos ni cada producto por separado. Si ya aparece Correcto, este paso está hecho.
4. Como comprobación adicional, en la barra superior **Inspeccionar las URL** puedes pegar una de estas URLs, pulsar **Probar URL publicada** y luego **Solicitar indexación** si corresponde. El sitemap y los enlaces internos ya permiten descubrirlas; esta solicitud manual es opcional:
   - Portada: `https://braksyrepuestos.com/`
   - Catálogo: `https://braksyrepuestos.com/repuestos`
   - Categoría: `https://braksyrepuestos.com/repuestos/motor`
   - Ficha: `https://braksyrepuestos.com/repuestos/motor/hyundai/filtro-de-aceite-1`
5. Revisa **Indexación → Páginas** y **Rendimiento** cuando Google termine de procesar los datos. Las URLs ya publicadas pueden descubrirse por sitemap y enlaces internos; las altas nuevas se incorporan al sitemap automáticamente, con una caché de 15 segundos.

Si aparece **No se ha podido obtener**, revisa el detalle y la prueba de URL publicada del sitemap. El servidor ya pasó validación HTTP 200, XML, canonical, robots y contenido de las 37 URLs actuales, pero solo Search Console puede confirmar el acceso real del rastreador de Google. No envíes contraseñas ni claves privadas para revisar un error.

## Alcance

El sitio está preparado para rastreo por nombre, códigos, marca, categoría y las aplicaciones reales escritas en las fichas. El contenido conserva referencias/fotografías de demostración: el negocio debe completar modelos compatibles, códigos y contenido propios para competir por consultas concretas. Google decide qué indexa y en qué posición aparece; ni el envío del sitemap ni una solicitud de rastreo garantizan aparecer por «repuestos en Lima».

La ficha de Google Maps es otra configuración: requiere la identidad y modalidad de atención reales de BRAKSY, ubicación y horarios confirmados. No reutilizar la ficha de ORC.

## Referencias oficiales

- [Informe Sitemaps y envío](https://support.google.com/webmasters/answer/7451001)
- [Inspección de URLs y solicitud de indexación](https://support.google.com/webmasters/answer/9012289)
- [Tipos de propiedad](https://support.google.com/webmasters/answer/34592)
- [Sitemap y descubrimiento desde robots.txt](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
