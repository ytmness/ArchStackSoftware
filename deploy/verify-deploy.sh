#!/usr/bin/env bash
# Verifica que PM2 y nginx sirven ArchStack (no otra app del VPS).
set -euo pipefail

PORT="${ARCHSTACK_PORT:-3052}"
HOST="${ARCHSTACK_VERIFY_HOST:-127.0.0.1}"
BASE_URL="http://${HOST}:${PORT}"
NGINX_HOSTS=(
  "archstack.software"
  "www.archstack.software"
  "archstacksoftware.com"
  "www.archstacksoftware.com"
)

fail_wrong_app() {
  local label="$1"
  local snippet="$2"
  echo "ERROR: ${label} no sirve ArchStack."
  if echo "$snippet" | grep -qi "thrive formative\|coming-soon-page"; then
    echo "       Detectado: Thrive Formative (puerto/nginx equivocado)."
    echo "       Ejecuta: sudo bash deploy/reload-nginx.sh"
  fi
  echo "       Fragmento: ${snippet:0:220}"
  exit 1
}

echo "==> Verificando ArchStack en ${BASE_URL}..."

for attempt in 1 2 3 4 5; do
  if HEALTH=$(curl -fsS -m 8 "${BASE_URL}/api/health" 2>/dev/null); then
    if echo "$HEALTH" | grep -q '"service":"archstack"'; then
      echo "==> PM2 OK: ${HEALTH}"
      break
    fi
    fail_wrong_app "PM2 :${PORT}" "$HEALTH"
  fi
  if [ "$attempt" -eq 5 ]; then
    echo "ERROR: ArchStack no respondió en ${BASE_URL}/api/health"
    echo "       Revisa: pm2 logs archstack --lines 50"
    exit 1
  fi
  sleep 2
done

if ! command -v nginx >/dev/null 2>&1; then
  echo "==> Nginx no instalado; verificación directa en :${PORT} suficiente."
  exit 0
fi

echo "==> Verificando nginx (puerto 80)..."
nginx_ok=0
for domain in "${NGINX_HOSTS[@]}"; do
  HEALTH=$(curl -fsS -m 8 -H "Host: ${domain}" "http://127.0.0.1/api/health" 2>/dev/null || true)
  if [ -z "$HEALTH" ]; then
    continue
  fi
  if echo "$HEALTH" | grep -q '"service":"archstack"'; then
    echo "==> Nginx OK (Host: ${domain}): ${HEALTH}"
    nginx_ok=1
    break
  fi
  HOME=$(curl -fsS -m 8 -H "Host: ${domain}" "http://127.0.0.1/" 2>/dev/null | head -c 300 || true)
  fail_wrong_app "nginx Host ${domain}" "$HOME"
done

if [ "$nginx_ok" -eq 0 ]; then
  echo "WARN: nginx no expone ArchStack en :80 para los dominios conocidos."
  echo "      Ejecuta: sudo bash deploy/reload-nginx.sh"
fi
