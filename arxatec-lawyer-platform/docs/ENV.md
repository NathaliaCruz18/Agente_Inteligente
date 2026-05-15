# Variables de Entorno

## Resumen
Las variables se leen vía `import.meta.env.*` y están encapsuladas en `src/config/env/index.ts`. Deben definirse con prefijo `VITE_` para que Vite las inyecte en build.

## Variables
- `VITE_API_URL`
  - Descripción: Base URL de la API REST (versión v1).
  - Default: `http://localhost:3000/api/v1`.
  - Uso: `axiosInstance.baseURL` para todos los servicios.
- `VITE_SOCKET_URL`
  - Descripción: Base URL para conexiones de `socket.io-client`.
  - Default: `http://localhost:3000`.
  - Uso: Inicialización de sockets en features que lo requieran.

## Dónde se usan
- `src/interceptors/index.ts`: crea `axiosInstance` con `API_URL` y añade `Authorization` desde `localStorage`.
- Hooks/servicios en `src/modules/**/services`: consumen `axiosInstance`.
- Sockets en features que lo requieran toman `SOCKET_URL`.

## Ejemplos de configuración
### Desarrollo (`.env.development.local`)
```
VITE_API_URL=http://localhost:3000/api/v1
VITE_SOCKET_URL=http://localhost:3000
```

### Producción (`.env.production`)
```
VITE_API_URL=https://api.arxatec.com/api/v1
VITE_SOCKET_URL=https://api.arxatec.com
```

## Consideraciones
- Variables `VITE_*` se sustituyen en tiempo de build; cambiarlas requiere reconstruir.
- No incluir secretos del lado del cliente. Tokens se manejan vía `localStorage` y `Authorization`.
- Mantener coherencia de versiones de API (`/api/v1`) entre entornos.

