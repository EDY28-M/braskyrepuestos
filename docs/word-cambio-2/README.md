# Observaciones del Word «cambio 2 (1)»

Aplicadas al inicio público de https://braksyrepuestos.com/ el 7 de noviembre de 2026.

| Captura del Word | Ubicación corregida | Resultado |
| --- | --- | --- |
| 1. Presentación junto a la foto de repuestos | `CompanySection.jsx` | Dos párrafos de importación, marcas, catálogo, venta al por mayor y menor, envíos y dirección del almacén. Se conserva «vehículo» correctamente escrito. |
| 2. Mapa del Perú y camión | `ShippingSection.jsx` | Nueva introducción y tres beneficios completos: agencia, compatibilidad y seguimiento. |
| 3. Tres bloques informativos antes del contacto | `seoContent.js` y `SeoColumns.jsx` | Sustitución del conjunto por «Tus envíos desde Ate, Lima con BRAKSY», introducción, lista de tres beneficios y cierre. Se corrigió la concordancia a «se embala y protege». |
| 4. Formulario de contacto | `QuickContactForm.jsx` | Introducción con «te responderemos por correo o WhatsApp a la brevedad». |
| 5. Botón flotante de WhatsApp | `WhatsAppFab.jsx` | Etiqueta «Escribir al WhatsApp» al pasar el cursor o enfocar con teclado. Escape la cierra. |

Se conservaron los enlaces de contacto, imágenes editables, formulario y diseño existente. La lista informativa usa viñetas y títulos destacados. La etiqueta permite mover el cursor hacia el texto sin desaparecer y permanece dentro de la pantalla a 320 px.

## Verificación

- ESLint aprobado en los componentes modificados.
- Compilaciones de cliente y renderizado público aprobadas.
- Verificación visual y geométrica a 320, 390, 768, 1280 y 1440 px, sin desbordamientos.
- Comprobación de etiqueta con cursor, teclado, Escape y movimiento reducido.
- Axe sin infracciones en los bloques revisados; sin errores JavaScript.
- Despliegue con `npm run deploy:prod`, Nginx válido y API comprobada.
- Inicio, catálogo y acceso responden HTTP 200; las cinco correcciones están en el HTML inicial del servidor.

`local-review.json`, `production-review.json` y `http-review.json` contienen los resultados. Las capturas con prefijo `production-` proceden del dominio público. `cambios.diff` conserva el cambio de código respecto al inicio de este trabajo.
