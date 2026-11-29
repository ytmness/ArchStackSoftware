#!/usr/bin/env bash
# Limpia artefactos del build anterior antes de `npm run build`.
set -euo pipefail

APP_DIR="${APP_DIR:-$(cd "$(dirname "$0")/.." && pwd)}"
cd "$APP_DIR"

echo "==> Prebuild: eliminando dist anterior..."
rm -rf dist

# Nota: NO detenemos PM2 aquí para evitar downtime durante el build.
# El PM2 restart debe hacerse manualmente después del build exitoso.

# Legacy: ignorar .next viejo (puede tener permisos incorrectos).
rm -rf .next 2>/dev/null || true
