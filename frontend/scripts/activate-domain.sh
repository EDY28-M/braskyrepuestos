#!/usr/bin/env bash
set -euo pipefail

exec 9>/run/lock/brasky-domain-activate.lock
flock -n 9 || exit 0

STATE_DIR=/var/lib/brasky-domain
CERT_DIR=/etc/letsencrypt/live/braksyrepuestos.com
mkdir -p "$STATE_DIR"

if [[ ! -s "$CERT_DIR/fullchain.pem" || ! -s "$CERT_DIR/privkey.pem" ]]; then
  # Require the authoritative DNS and at least one public resolver to agree.
  # An unrelated resolver's cached parking record must not block activation.
  if ! /usr/bin/node --input-type=module <<'JS'
import { Resolver } from 'node:dns/promises';
const expected = '173.249.205.5';
const hosts = ['braksyrepuestos.com', 'www.braksyrepuestos.com'];
async function check(server) {
  const resolver = new Resolver({ timeout: 5000, tries: 1 });
  resolver.setServers([server]);
  for (const host of hosts) {
      const addresses = await resolver.resolve4(host);
      if (!addresses.length || addresses.some(ip => ip !== expected)) throw new Error('A record does not point exclusively to the VPS');
      const ipv6 = await resolver.resolve6(host).catch(error => {
        if (['ENODATA', 'ENOTFOUND'].includes(error.code)) return [];
        throw error;
      });
      if (ipv6.length) throw new Error('Unexpected AAAA record; verify IPv6 routing before ACME');
  }
}
try {
  const bootstrap = new Resolver({ timeout: 5000, tries: 1 });
  bootstrap.setServers(['1.1.1.1']);
  const nameservers = await bootstrap.resolveNs(hosts[0]);
  if (!nameservers.length) throw new Error('No authoritative nameservers');
  for (const nameserver of nameservers) {
    const [address] = await bootstrap.resolve4(nameserver);
    await check(address);
  }
  let publicReady = false;
  for (const server of ['1.1.1.1', '8.8.8.8']) {
    try {
      await check(server);
      publicReady = true;
    } catch (error) {
      console.log(`DNS cache pending (${server}): ${error.message}`);
    }
  }
  if (!publicReady) throw new Error('Public DNS has not propagated yet');
} catch (error) {
  console.log(`Waiting for DNS: ${error.message}`);
  process.exit(1);
}
JS
  then
    printf 'waiting-for-dns\n' > "$STATE_DIR/status"
    exit 0
  fi

  # Avoid repeating a failed issuance more than once per hour.
  if [[ -e "$STATE_DIR/last-acme-attempt" ]] && find "$STATE_DIR/last-acme-attempt" -mmin -60 -print -quit | read -r _; then
    echo 'Waiting before retrying certificate issuance.'
    exit 0
  fi
  touch "$STATE_DIR/last-acme-attempt"
  printf 'issuing-certificate\n' > "$STATE_DIR/status"
  if command -v restorecon >/dev/null 2>&1; then
    restorecon -R /var/www/brasky-acme
  fi
  /usr/bin/certbot certonly --webroot --webroot-path /var/www/brasky-acme \
    --cert-name braksyrepuestos.com \
    -d braksyrepuestos.com -d www.braksyrepuestos.com \
    --non-interactive --agree-tos --register-unsafely-without-email
fi

ACTIVE_CONF=/etc/nginx/conf.d/brasky-domain.conf
cp "$ACTIVE_CONF" "$STATE_DIR/nginx-before-https.conf"
install -m 0644 /etc/brasky/domain/nginx-https.conf "$ACTIVE_CONF"
if ! nginx -t; then
  install -m 0644 "$STATE_DIR/nginx-before-https.conf" "$ACTIVE_CONF"
  exit 1
fi
printf 'activating-https\n' > "$STATE_DIR/status"
systemctl reload nginx
curl --noproxy '*' --fail --silent --show-error --max-time 5 \
  --retry 10 --retry-all-errors --retry-delay 1 --retry-max-time 30 \
  --resolve braksyrepuestos.com:443:127.0.0.1 https://braksyrepuestos.com/healthz
curl --noproxy '*' --fail --silent --show-error --max-time 5 \
  --retry 10 --retry-all-errors --retry-delay 1 --retry-max-time 30 \
  --resolve braksyrepuestos.com:443:127.0.0.1 https://braksyrepuestos.com/api/auth/ping
printf 'https-active\n' > "$STATE_DIR/status"
systemctl disable --now brasky-domain-activate.timer
echo 'HTTPS active: https://braksyrepuestos.com (www redirects to the canonical domain).'
