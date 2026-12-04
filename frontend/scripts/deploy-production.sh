#!/usr/bin/env bash
# Despliegue de producción de Brasky (frontend + verificación de la API .NET).
# La API y la base MySQL viven en /root/proyectos/Brasky/backend.
#
# Uso (como root):  ./scripts/deploy-production.sh   (o: npm run deploy:prod)
set -euo pipefail

cd "$(dirname "$0")/.."

SITE_URL="${BRASKY_SITE_URL:-https://braksyrepuestos.com}"
DIST_DIR="${BRASKY_DIST_DIR:-/var/www/brasky-frontend}"
API_UNIT="brasky-api.service"
NGINX_CONF="/etc/nginx/conf.d/brasky.conf"

echo "==> Build de producción contra la API real (VITE_SITE_URL=$SITE_URL)"
VITE_API_BASE_URL=/api VITE_SITE_URL="$SITE_URL" npm run build
VITE_API_BASE_URL=/api VITE_SITE_URL="$SITE_URL" npm run build:seo

echo "==> Publicando estáticos en $DIST_DIR"
mkdir -p "$DIST_DIR"
rsync -a --delete dist/ "$DIST_DIR/"
chown -R root:root "$DIST_DIR"
find "$DIST_DIR" -type d -exec chmod 755 {} +
find "$DIST_DIR" -type f -exec chmod 644 {} +
command -v restorecon >/dev/null 2>&1 && restorecon -R "$DIST_DIR"

echo "==> Instalando renderizado público y sitemap de BRAKSY"
install -d -m 0755 /opt/brasky-seo
install -m 0644 server-dist/render.mjs /opt/brasky-seo/render.mjs
install -m 0644 scripts/seo-server.mjs /opt/brasky-seo/server.mjs
install -m 0644 deploy/brasky-seo.service /etc/systemd/system/brasky-seo.service
systemctl daemon-reload
systemctl enable brasky-seo.service >/dev/null
systemctl restart brasky-seo.service
for attempt in $(seq 1 40); do
  if curl -fsS -m 5 http://127.0.0.1:8789/healthz >/dev/null 2>&1; then break; fi
  sleep 0.25
done
curl -fsS -m 15 http://127.0.0.1:8789/repuestos >/dev/null

echo "==> Instalando y recargando nginx"
mkdir -p /etc/nginx/snippets /etc/brasky/domain /var/www/brasky-acme/.well-known/acme-challenge
if command -v restorecon >/dev/null 2>&1; then
  restorecon -R /var/www/brasky-acme
fi
install -m 0644 deploy/nginx-brasky-app.conf /etc/nginx/snippets/brasky-app.conf
install -m 0644 deploy/nginx-brasky-crawl-log.conf /etc/nginx/conf.d/00-brasky-crawl-log.conf
install -m 0644 deploy/nginx-brasky-domain-https.conf /etc/brasky/domain/nginx-https.conf
install -m 0644 deploy/nginx-brasky.conf "$NGINX_CONF"
if [[ -s /etc/letsencrypt/live/braksyrepuestos.com/fullchain.pem && -s /etc/letsencrypt/live/braksyrepuestos.com/privkey.pem ]]; then
  install -m 0644 deploy/nginx-brasky-domain-https.conf /etc/nginx/conf.d/brasky-domain.conf
else
  install -m 0644 deploy/nginx-brasky-domain-http.conf /etc/nginx/conf.d/brasky-domain.conf
fi
nginx -t
systemctl reload nginx

echo "==> Verificando la API .NET"
systemctl is-active --quiet "$API_UNIT" || {
  echo "ERROR: $API_UNIT no está activo. Ejecuta backend/deploy/deploy-production.sh"
  exit 1
}
curl -fsS -m 5 "http://127.0.0.1:8081/api/auth/ping" >/dev/null

LOGIN_STATUS="$(curl -s -o /dev/null -w '%{http_code}' -m 5 \
  -X POST "http://127.0.0.1:8081/api/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"username":"__ping__","password":"__ping__"}')"
if [[ "$LOGIN_STATUS" != "401" ]]; then
  echo "ERROR: /api/auth/login devolvió $LOGIN_STATUS (se esperaba 401 con credenciales falsas)."
  exit 1
fi

echo "==> Listo: $SITE_URL/admin/login"
echo "    Backend: systemctl status $API_UNIT"
