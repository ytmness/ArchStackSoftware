#!/usr/bin/env bash
# Verifica que PM2 sirve ArchStack y no otra app en el mismo puerto.
set -euo pipefail

PORT="${ARCHSTACK_PORT:-3052}"
HOST="${ARCHSTACK_VERIFY_HOST:-127.0.0.1}"
BASE_URL="http://${HOST}:${PORT}"

echo "==> Verificando ArchStack en ${BASE_URL}..."

for attempt in 1 2 3 4 5; do
  if HEALTH=$(curl -fsS -m 8 "${BASE_URL}/api/health" 2>/dev/null); then
    if echo "$HEALTH" | grep -q '"service":"archstack"'; then
      echo "==> Verificación OK: ${HEALTH}"
      exit 0
    fi
    echo "ERROR: /api/health no es ArchStack: ${HEALTH}"
    exit 1
  fi
  sleep 2
done

HOME_SNIPPET=$(curl -fsS -m 8 "${BASE_URL}/" 2>/dev/null | head -c 400 || true)
if echo "$HOME_SNIPPET" | grep -qi "thrive formative\|coming-soon-page"; then
  echo "ERROR: el puerto ${PORT} sirve otra aplicación (p. ej. Thrive Formative), no ArchStack."
  echo "       Cambia ARCHSTACK_PORT o libera el puerto en el VPS."
  exit 1
fi

echo "ERROR: ArchStack no respondió en ${BASE_URL}/api/health tras varios intentos."
echo "       Revisa: pm2 logs archstack --lines 50"
exit 1
