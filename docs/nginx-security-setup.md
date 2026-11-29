# Configuración de seguridad nginx para ArchStack Software

Este documento describe las mejoras de seguridad implementadas en el archivo `deploy/nginx-archstacksoftware.conf`.

## Cambios implementados

### 1. Redirección HTTP → HTTPS

El puerto 80 ahora redirige todo el tráfico (excepto ACME challenges) a HTTPS:

```nginx
location / {
    return 301 https://$host$request_uri;
}
```

Esto asegura que todo el tráfico de producción use conexión cifrada.

### 2. Headers de seguridad

Se agregaron los siguientes headers al bloque HTTPS (443):

- **Strict-Transport-Security (HSTS)**: `max-age=31536000; includeSubDomains`
  - Fuerza HTTPS durante 1 año en navegadores modernos
  - Protege contra downgrades a HTTP

- **X-Content-Type-Options**: `nosniff`
  - Previene MIME-sniffing en navegadores
  - Reduce superficie de ataque XSS

- **Referrer-Policy**: `strict-origin-when-cross-origin`
  - Envía referrer solo a mismo origen en HTTPS
  - Protege privacidad de URLs internas

- **X-Frame-Options**: `SAMEORIGIN`
  - Previene clickjacking
  - Permite iframes solo del mismo dominio

- **Permissions-Policy**: `geolocation=(), microphone=(), camera=()`
  - Deshabilita APIs sensibles no necesarias
  - Reduce superficie de ataque

## Despliegue

Después de actualizar el archivo de configuración en el VPS:

```bash
# Verificar sintaxis
sudo nginx -t

# Si la verificación pasa, recargar nginx
sudo systemctl reload nginx
```

## Verificación

Verificar que los headers se envíen correctamente:

```bash
curl -I https://archstacksoftware.com/es
```

Debe mostrar todos los headers de seguridad en la respuesta.

## Notas adicionales

### X-Powered-By

Para remover el header `X-Powered-By: Next.js`, agregar en `next.config.ts`:

```typescript
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // ... resto de config
};
```

### Cache-Control

Las páginas de marketing deberían usar:
- `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` en lugar de `no-store`
- Esto permite back/forward cache sin servir contenido desactualizado

Implementar mediante `export const revalidate = 60` en las páginas de Next.js.
