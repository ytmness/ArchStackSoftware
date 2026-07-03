#!/usr/bin/env bash
# Apunta nginx de ArchStack al puerto 3052 (PM2) y recarga.
set -euo pipefail

APP_DIR="${APP_DIR:-$(cd "$(dirname "$0")/.." && pwd)}"
ARCHSTACK_PORT="${ARCHSTACK_PORT:-3052}"
TEMPLATE="$APP_DIR/deploy/nginx-archstacksoftware.conf"
SITES_AVAILABLE="/etc/nginx/sites-available/archstacksoftware.com"
SITES_ENABLED="/etc/nginx/sites-enabled/archstacksoftware.com"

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

echo "==> Nginx: sincronizando config de ArchStack → :${ARCHSTACK_PORT}..."

if [ -f "$TEMPLATE" ]; then
  run_sudo mkdir -p /etc/nginx/sites-available /etc/nginx/sites-enabled
  run_sudo cp "$TEMPLATE" "$SITES_AVAILABLE"
  run_sudo ln -sf "$SITES_AVAILABLE" "$SITES_ENABLED"
fi

# Parches en configs existentes (certbot u otros dominios).
for pattern in archstack archstacksoftware; do
  while IFS= read -r conf; do
    [ -n "$conf" ] || continue
    if grep -q "127.0.0.1:3050" "$conf" 2>/dev/null; then
      echo "==> Nginx: parcheando $conf (3050 → ${ARCHSTACK_PORT})"
      run_sudo sed -i "s|127.0.0.1:3050|127.0.0.1:${ARCHSTACK_PORT}|g" "$conf"
    fi
  done < <(run_sudo grep -rl "$pattern" /etc/nginx/sites-enabled/ /etc/nginx/sites-available/ 2>/dev/null || true)
done

run_sudo nginx -t
run_sudo systemctl reload nginx
echo "==> Nginx: recargado."
