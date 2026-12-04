#!/usr/bin/env bash
# Publica la API de Brasky y reinicia su servicio systemd.
# Requiere /etc/brasky/api.env con las credenciales de producción.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="${BRASKY_API_DIR:-/opt/brasky-api}"
UNIT="brasky-api.service"

cd "$ROOT"

echo "==> Publicando API en $TARGET"
dotnet publish src/Brasky.Api/Brasky.Api.csproj -c Release -o "$TARGET"

echo "==> Ajustando permisos"
install -d -o brasky -g brasky -m 0750 /var/lib/brasky
chown -R root:brasky "$TARGET"
find "$TARGET" -type d -exec chmod 0750 {} +
find "$TARGET" -type f -exec chmod 0640 {} +

echo "==> Instalando unidad systemd"
install -m 0644 deploy/brasky-api.service "/etc/systemd/system/$UNIT"
systemctl daemon-reload
systemctl enable "$UNIT" >/dev/null
systemctl restart "$UNIT"

echo "==> Verificando salud de la API"
for _ in $(seq 1 40); do
  if curl -fsS -m 2 http://127.0.0.1:5080/health >/dev/null 2>&1; then
    curl -fsS -m 5 http://127.0.0.1:5080/health
    echo
    exit 0
  fi
  sleep 0.5
done

echo "ERROR: la API no responde. Revisa: journalctl -u $UNIT -n 60 --no-pager"
exit 1
