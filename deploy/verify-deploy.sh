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
    echo "       Detectado: Thrive Formative."
  fi
  if echo "$snippet" | grep -qi "concretos\|estampados"; then
    echo "       Detectado: concretosestampados.com (nginx default_server equivocado)."
    echo "       Ejecuta: sudo bash deploy/reload-nginx.sh"
  fi
  echo "       Fragmento: ${snippet:0:240}"
  exit 1
}

assert_archstack_health() {
  local label="$1"
  local health="$2"
  if [ -z "$health" ]; then
    return 1
  fi
  if echo "$health" | grep -q '"service":"archstack"'; then
    echo "==> ${label}: ${health}"
    return 0
  fi
  fail_wrong_app "$label" "$health"
}

assert_archstack_page() {
  local label="$1"
  local html="$2"
  if echo "$html" | grep -qi "archstack"; then
    return 0
  fi
  fail_wrong_app "$label" "$html"
}

echo "==> Verificando ArchStack en ${BASE_URL}..."

for attempt in 1 2 3 4 5; do
  HEALTH=$(curl -fsS -m 8 "${BASE_URL}/api/health" 2>/dev/null || true)
  if assert_archstack_health "PM2 :${PORT}" "$HEALTH" 2>/dev/null; then
    break
  fi
  if [ "$attempt" -eq 5 ]; then
    echo "ERROR: ArchStack no respondió en ${BASE_URL}/api/health"
    echo "       Revisa: pm2 logs archstack --lines 50"
    exit 1
  fi
  sleep 2
done

if ! command -v nginx >/dev/null 2>&1; then
  exit 0
fi

echo "==> Verificando nginx (HTTP y HTTPS)..."
for domain in "${NGINX_HOSTS[@]}"; do
  for scheme in http https; do
    CURL_OPTS=(-fsS -m 8 -H "Host: ${domain}")
    if [ "$scheme" = "https" ]; then
      CURL_OPTS+=(-k)
    fi
    HEALTH=$(curl "${CURL_OPTS[@]}" "${scheme}://127.0.0.1/api/health" 2>/dev/null || true)
    if [ -n "$HEALTH" ]; then
      assert_archstack_health "nginx ${scheme} Host ${domain}" "$HEALTH"
      PAGE=$(curl "${CURL_OPTS[@]}" "${scheme}://127.0.0.1/es" 2>/dev/null | head -c 500 || true)
      assert_archstack_page "nginx ${scheme} /es Host ${domain}" "$PAGE"
    fi
  done
done

echo "==> Verificación nginx completada."
