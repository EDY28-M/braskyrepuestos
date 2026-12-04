#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

mkdir -p /etc/brasky/domain /etc/systemd/system/brasky-api.service.d
install -m 0755 scripts/activate-domain.sh /usr/local/sbin/brasky-domain-activate
install -m 0644 deploy/nginx-brasky-domain-https.conf /etc/brasky/domain/nginx-https.conf
install -m 0644 deploy/brasky-domain-activate.service /etc/systemd/system/brasky-domain-activate.service
install -m 0644 deploy/brasky-domain-activate.timer /etc/systemd/system/brasky-domain-activate.timer

python3 - <<'PY'
from pathlib import Path
import shlex

origins = []
for line in Path('/etc/brasky/api.env').read_text().splitlines():
    if line.startswith('CorsOrigins='):
        parsed = shlex.split(line.split('=', 1)[1])
        if parsed:
            origins = parsed[0].split(',')
for origin in [
    'http://173.249.205.5:8081',
    'http://braksyrepuestos.com', 'http://www.braksyrepuestos.com',
    'https://braksyrepuestos.com', 'https://www.braksyrepuestos.com',
]:
    if origin not in origins:
        origins.append(origin)
Path('/etc/brasky/domain/api-domain.env').write_text(
    'AppSettings__FrontendUrl=https://braksyrepuestos.com\n'
    + 'CorsOrigins=' + ','.join(origins) + '\n'
)
PY

install -m 0644 deploy/brasky-api-domain.conf /etc/systemd/system/brasky-api.service.d/domain.conf
systemctl daemon-reload
systemctl restart brasky-api.service
curl --fail --silent --show-error --retry 10 --retry-all-errors --retry-delay 1 \
  --max-time 5 http://127.0.0.1:5080/api/auth/ping >/dev/null
systemctl enable --now brasky-domain-activate.timer
systemctl start --no-block brasky-domain-activate.service
