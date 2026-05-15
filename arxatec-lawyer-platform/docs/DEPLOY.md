# Despliegue

## Desarrollo
- Requisitos: `Node.js >= 20`, `npm`.
- Instalar dependencias: `npm install`.
- Configurar entorno: definir `VITE_API_URL` y `VITE_SOCKET_URL` según `docs/ENV.md`.
- Ejecutar dev server: `npm run dev` (por defecto `http://localhost:5173`).
- Tests:
  - Unitarios: `npm run test:unit`.
  - E2E: `npm run test:e2e` (configura y reutiliza el servidor dev automáticamente).

## Producción
- Configurar variables (`VITE_API_URL`, `VITE_SOCKET_URL`) en el sistema de build.
- Construir: `npm run build` → salida en `dist/`.
- Servir estáticos:
  - Opción rápida: `npm run preview` (servidor de Vite).
  - Cualquier servidor de estáticos (Nginx, Apache, CDN, Vercel, Netlify).

### Ejemplo Nginx
```
server {
  listen 80;
  server_name app.arxatec.com;
  root /var/www/arxatec/dist;
  location / {
    try_files $uri /index.html;
  }
}
```

## CI/CD (orientativo)
- Pasos:
  - Instalar deps.
  - Lint (`npm run lint`) y unit tests (`npm run test:unit`).
  - Build con `VITE_*` adecuados.
  - Publicar `dist/` al host/CDN.
- E2E opcionales en pre-producción usando `Playwright` contra entorno `preview`.

## Notas
- Las variables `VITE_*` se incrustan en build; cambiar en producción implica reconstruir.
- Evitar exponer secretos del backend en el cliente; tokens se manejan por `localStorage` e interceptores.

