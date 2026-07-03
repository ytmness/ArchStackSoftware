#!/usr/bin/env bash
# Diagnóstico: qué app responde por dominio en este VPS.
set -euo pipefail

ARCHSTACK_PORT="${ARCHSTACK_PORT:-3052}"
DOMAINS=(
  "archstacksoftware.com"
  "www.archstacksoftware.com"
  "archstack.software"
  "www.archstack.software"
)

check() {
  local scheme="$1"
  local host="$2"
  local url="${scheme}://127.0.0.1/api/health"
  local body
  body=$(curl -kfsS -m 6 -H "Host: ${host}" "$url" 2>/dev/null || echo "SIN_RESPUESTA")
  local title
  title=$(curl -kfsS -m 6 -H "Host: ${host}" "${scheme}://127.0.0.1/es" 2>/dev/null | grep -oP '(?<=<title>)[^<]+' | head -1 || echo "—")
  printf "  %-28s %-6s health=%s  title=%s\n" "$host" "$scheme" "$body" "$title"
}

echo "==> PM2 directo :${ARCHSTACK_PORT}"
curl -fsS -m 6 "http://127.0.0.1:${ARCHSTACK_PORT}/api/health" 2>/dev/null || echo "  NO RESPONDE"
echo ""

echo "==> Nginx por dominio (debe ser archstack en todos):"
for d in "${DOMAINS[@]}"; do
  check "http" "$d"
  check "https" "$d"
done

echo ""
echo "==> server_name en sites-enabled:"
grep -R "server_name" /etc/nginx/sites-enabled/ 2>/dev/null || sudo grep -R "server_name" /etc/nginx/sites-enabled/ 2>/dev/null || true
