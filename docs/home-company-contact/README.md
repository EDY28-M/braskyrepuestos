# Empresa y contacto breve

Home amplía la presentación de BRAKSY con información confirmada de sus líneas de repuestos, vehículos particulares y de trabajo, atención desde Ate y envíos coordinados. Conserva la galería de imágenes controlada por Personalización, la caché y los efectos existentes.

El contacto breve usa únicamente correo y mensaje (5–600 caracteres en el formulario), mantiene el contenido cuando falla, evita doble clic y tiene confirmación animada avión/check con variante de movimiento reducido. Se conservó el bloque de mapa/visita existente. «Mensaje enviado» significa aceptación por el servidor de correo; «Consulta recibida» significa consulta guardada en MySQL y notificación en cola.

La API ahora envía contactos y recuperaciones de contraseña mediante `IEmailDelivery` y `EmailDeliveryService`: SMTP nativo o API de Brevo. Cola persistente en `/var/lib/brasky/mail-outbox`, contenido cifrado con Data Protection, escritura atómica y reintento cada30s con espera creciente hasta10min. Contacto caduca al día; recuperación en28min, antes del token de30min. La clave de protección reside en el perfil persistente del usuario del servicio y no en la carpeta de despliegue. No se registran cuerpo, claves ni tokens en logs. Se mantiene hash del token en base, uso único y respuesta genérica a recuperación. Contacto limitado a5solicitudes/minuto/IP.

## Correo externo activado

El usuario confirmó SMTP de Gmail y posteriormente aportó la cuenta real y una contraseña de aplicación. El remitente y receptor de consultas es `caterno99@gmail.com`; conexión `smtp.gmail.com:587` con STARTTLS. La clave solo se guarda en `/etc/brasky/api.env` con permisos600; no está en código, frontend, documentación ni memoria. La contraseña de ejemplo de ORC fue sustituida. ORC no se modificó.

Activación comprobada en producción: autenticación SMTP aceptada; consulta enviada desde el Home con respuesta `deliveryStatus=sent`, y confirmada en INBOX mediante IMAP de solo lectura. La cuenta remitente también tiene una cuenta de usuario activa en el sistema: se solicitó recuperación real, se confirmó un correo nuevo de recuperación en INBOX y un hash de token vigente en base de datos. No se leyó ni expuso el token del correo; la respuesta pública no incluyó tokens, y la contraseña de acceso no se cambió. Cola vacía al finalizar. Evidencia en `docs/gmail-activation/review.json`.

Configuración exclusivamente de servidor: `EmailSettings__BrevoApiKey` o `EmailSettings__SmtpServer`, `SmtpPort`, `EnableSsl`, `SenderEmail`, `SenderName`, `Password`, `ContactRecipientEmail`; `AppSettings__FrontendUrl` apunta a Brasky. No colocar secretos en variables `VITE_`, frontend, documentación o memoria.

## Evidencia

`frontend/scripts/verify-home-contact.mjs` usa un backend aislado en5083/frontend5183 y un SMTP de captura local. `integration-review.json`: recepción por SMTP local, Reply-To, errores sin borrar texto, animación, accesibilidad WCAG, móvil320/390, movimiento reducido, cola cifrada/reintento, correo de recuperación y token de un uso. Cuatro pruebas unitarias de caché, ESLint y build .NET/Vite correctos. Imágenes de los bloques y estados en esta carpeta. Los mensajes SMTP de prueba y los tokens se mantienen fuera de documentación y se eliminan al terminar.

Publicado y verificado en producción: `production-review.json` confirma presentación/galería, dos campos, validación API, respuesta de recuperación genérica sin tokens, accesibilidad, animación compilada, móvil320/390, restauración de scroll y exclusión de datos de contacto de la caché pública. Los estados enviados/pendientes de la comprobación visual se simularon en el navegador; no se enviaron correos reales en producción. API, base y nginx saludables. Base aislada, usuario SQL y capturas SMTP temporales eliminados. Respaldos previos en `/var/backups/brasky/20261026-home-contact` (acceso exclusivo root).
