#!/usr/bin/env bash
# Instala SOLO el virtual host de ArchStack (no toca otros sitios del VPS).
set -euo pipefail

APP_DIR="${APP_DIR:-$(cd "$(dirname "$0")/.." && pwd)}"
ARCHSTACK_PORT="${ARCHSTACK_PORT:-3052}"
TEMPLATE="$APP_DIR/deploy/nginx-archstacksoftware.conf"
OUT="/etc/nginx/sites-available/archstacksoftware.com"
ENABLED="/etc/nginx/sites-enabled/archstacksoftware.com"
CERT="/etc/letsencrypt/live/archstacksoftware.com/fullchain.pem"
TMP="$(mktemp)"

if ! command -v nginx >/dev/null 2>&1; then
  echo "==> Nginx: no instalado, omitiendo."
  exit 0
fi

run_sudo() {
  if sudo -n true 2>/dev/null; then
    sudo -n "$@"
  else
    sudo "$@"
  fi
}

echo "==> Nginx: configurando virtual host ArchStack → 127.0.0.1:${ARCHSTACK_PORT}"

# map para WebSocket (si no existe en nginx.conf global, esta línea en server basta con Connection upgrade)
sed "s|127.0.0.1:3052|127.0.0.1:${ARCHSTACK_PORT}|g" "$TEMPLATE" > "$TMP"

if [ -f "$CERT" ]; then
  echo "==> Nginx: certificado SSL detectado, habilitando bloque :443"
else
  echo "==> Nginx: sin certificado SSL, solo :80 (ejecuta deploy/ssl-certbot.sh después)"
  awk '/# ARCHSTACK_SSL_BLOCK_BEGIN/,/# ARCHSTACK_SSL_BLOCK_END/ {next} {print}' "$TMP" > "${TMP}.http"
  mv "${TMP}.http" "$TMP"
fi

run_sudo mkdir -p /etc/nginx/sites-available /etc/nginx/sites-enabled
run_sudo cp "$TMP" "$OUT"
run_sudo ln -sf "$OUT" "$ENABLED"
rm -f "$TMP"

# Asegurar que este sitio no sea default_server (evita robar tráfico de otros dominios).
run_sudo sed -i 's/ listen 443 ssl default_server;/ listen 443 ssl;/g' "$OUT" 2>/dev/null || true
run_sudo sed -i 's/ listen 80 default_server;/ listen 80;/g' "$OUT" 2>/dev/null || true

run_sudo nginx -t
run_sudo systemctl reload nginx
echo "==> Nginx: virtual host ArchStack instalado en ${OUT}"
