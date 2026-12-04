# Dominio de producción BRAKSY

Dominio canónico solicitado: https://braksyrepuestos.com.
VPS: 173.249.205.5. API .NET:127.0.0.1:5080.

## Estado actual: HTTPS activo

Certificado Let's Encrypt válido para apex y www, emitido e instalado el
27 de octubre de2026, con vencimiento25 de enero de2027. HTTP y www
redirigen301 al apexHTTPS conservando ruta y query. La renovación simulada
de Certbot terminó correctamente; certbot-renew.timer permanece habilitado.
El timer de activación se deshabilitó al completar; estado `https-active`.

Verificado HTTPS con validación real del certificado: Inicio, Catálogo y
Login200, API200 y login inválido401, sin erroresJS ni peticionesHTTP.
La consulta HTTPS con DNS normal también devolvió200. Evidencia:
`https-verification.json`. Se verificó la renovación con
`certbot renew --dry-run --cert-name braksyrepuestos.com --no-random-sleep-on-renew`.

El bloqueo original era una caché pública que aún devolvía parking tras
cambiar GoDaddy. La activación ahora contrasta DNS autoritativo y exige
al menos un resolver público actualizado. Los healthchecks reintentan
hasta30s porque `systemctl reload nginx` puede retornar antes de que los
nuevos workers sirvan el nuevo certificado.

## Estado inicial verificado

GoDaddy mantiene el dominio aparcado: A15.197.148.33 y3.33.130.190.
Nameservers: ns65.domaincontrol.com y ns66.domaincontrol.com.
www es CNAME de braksyrepuestos.com. Sin AAAA ni CAA.
Se pidió al usuario cambiar el registro A de nombre @, valor Parked, a
173.249.205.5. El cambio ya se completó; TTL actual observado1800 segundos.

## Configuración instalada

- Nginx atiende ambos nombres en80 con la misma web/API del puerto8081.
- `frontend/deploy/nginx-brasky-app.conf` contiene las reglas comunes,
  incluidas API, recursos, rutas SPA y el desafío ACME. El despliegue instala
  el snippet en `/etc/nginx/snippets/brasky-app.conf`.
- `npm run deploy:prod` usa `https://braksyrepuestos.com` por defecto para
  canonical, robots y sitemap. Instala el vhost HTTP o HTTPS según exista
  el certificado; no elimina el acceso existente por IP:8081.
- `frontend/scripts/setup-domain.sh` instala la activación y un override de
  systemd para la URL de recuperación y CORS del dominio, preservando los
  orígenes existentes. Solo escribe URLs públicas en
  `/etc/brasky/domain/api-domain.env`; no copia credenciales.
- `EnvironmentFile` posterior es necesario: systemd da prioridad a
  EnvironmentFile frente a Environment, incluso si Environment está en
  un drop-in posterior.

## Activación automática de HTTPS

`brasky-domain-activate.timer` comprueba DNS cada2min. Verifica A y ausencia
de AAAA inesperados en todos los servidores autoritativos y exige que al
menos un resolver público (Cloudflare o Google) coincida. Una caché de
parking antigua en otro resolver no bloquea la activación. Cuando ambos
nombres apuntan exclusivamente al VPS, emite el certificado Let's Encrypt con Certbot
webroot para ambos nombres e instala el vhost HTTPS.

HTTP y www redirigen al dominio canónico HTTPS, conservando ruta/query.
El desafío ACME sigue disponible en80 para renovar. Se reutiliza
`certbot-renew.timer` y su hook existente que recarga Nginx.

La activación prueba Nginx y healthchecks HTTPS con validación del
certificado y luego deshabilita su timer. Estado:
`/var/lib/brasky-domain/status`. Logs:
`journalctl -u brasky-domain-activate.service`.
Los intentos fallidos de emisión se espacian al menos1hora.
El webroot ACME requiere `restorecon -R /var/www/brasky-acme` en este VPS
con SELinux Enforcing; sin el contexto httpd_sys_content_t, try_files devuelve
404 por un stat() denegado. El despliegue y la activación lo aplican.

## Validación

Nginx activo y plantilla TLS verificados con `nginx -t`; el certificado
temporal de la comprobación de sintaxis no se instaló y fue eliminado.
Build y API correctos. Pruebas con resolución local de DNS en
`verification.json`: portada, catálogo, acceso, API y www.
La verificación local inicial se completó después con la verificaciónHTTPS
y DNS público descritos en Estado actual.

Para instalar de nuevo: ejecutar `npm run deploy:prod` y después
`bash scripts/setup-domain.sh` desde frontend.
