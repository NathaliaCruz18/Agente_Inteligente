# Guía para Agentes (AI)

Este documento te da el contexto mínimo y suficiente para implementar nuevas features en Arxatec Lawyer Platform de forma consistente con la arquitectura y librerías usadas.

## Stack y convenciones
- Frontend SPA con `React 19` + `TypeScript` sobre `Vite 7` (`@vitejs/plugin-react-swc`).
- Routing con `react-router-dom` (`createBrowserRouter`) y guards/layouts.
- Datos y caché con `@tanstack/react-query`; cliente HTTP `axios` con interceptores.
- Estado global puntual con `zustand`.
- Formularios con `react-hook-form` + `zod` (`@hookform/resolvers/zod`).
- Estilos con `tailwindcss` y utilidades `clsx`, `tailwind-merge`.
- UI basada en Radix y componentes internos (`src/components/ui`), iconos `lucide-react`, notificaciones `sonner`.
- Tiempo real con `socket.io-client` si aplica.
- Tests unitarios con `vitest` + `@testing-library/react`. E2E con `Playwright`.
- Alias de rutas: `@` → `./src` (ver `vite.config.ts`).

## Estructura del proyecto
- `src/components/`: layout, guards, UI comunes.
- `src/modules/<dominio>/<feature>/`: `components/`, `pages/`, `schemas/`, `services/`, `types/`, `hooks/`, `utils/`.
- `src/config/env`: variables de entorno (`API_URL`, `SOCKET_URL`).
- `src/interceptors`: `axiosInstance` con `baseURL` y `Authorization` desde `localStorage`.
- `src/routes`: definición de rutas públicas/privadas y layouts (`Auth`, `Onboarding`, `Sidebar`).
- `src/store`: estado global (ej. `useUserStore`).
- `src/tests/setup.ts`: configuración de testing JSDOM y utilidades.

## Patrones clave
- Servicios HTTP usan `axiosInstance` y retornan `data.data` de la respuesta.
- Interceptor de requests añade `Authorization: Bearer TOKEN_AUTH` si existe.
- Interceptor de responses normaliza errores con `response.data.description`.
- Fetching/mutations se realizan vía `react-query` (`useQuery`, `useMutation`), nunca con `useEffect` manual para llamadas a API.
- Formularios declaran `schemas` con `zod` y usan `react-hook-form` con `zodResolver`.
- Estados efímeros y usuario autenticado en `zustand`; claves de `localStorage` centralizadas en `src/constants/local_storage`.
- UI reutiliza componentes de `src/components/ui` y estilos tailwind; feedback con `sonner`.

## Receta para una nueva feature
1. Crear módulo/feature:
   - `src/modules/<dominio>/<feature>/{components,pages,schemas,services,types}`.
2. Tipos y validación:
   - Definir `types` para requests/responses.
   - Crear `schemas` con `zod`.
3. Servicios:
   - Implementar funciones con `axiosInstance` (`GET/POST/PUT/DELETE`) y retornar `data.data`.
4. Hooks de datos:
   - `useQuery` para lecturas; `useMutation` para escrituras con `onSuccess`/`onError`.
5. UI y páginas:
   - Construir `components` reutilizando `src/components/ui`; manejar estados de carga/error.
   - Formularios con `react-hook-form` + `zodResolver`.
6. Routing:
   - Exportar `pages/index.tsx` y registrar ruta en `src/routes/*` si es nueva.
7. Estado global:
   - Usar `zustand` solo si es estrictamente necesario (ej. usuario).
8. Mensajería:
   - Usar `sonner` para notificaciones de éxito/error.
9. Tests:
   - Unitarios de servicios y componentes (`vitest` + `@testing-library/react`).
   - E2E en `src/**/__tests__/e2e` o `*.e2e.spec.ts` (Playwright).
10. Lint y tipos:
   - Respetar reglas ESLint (`no any`, no `console.log`, hooks rules).

## Rutas y acceso
- Auth: `/login`, `/register`, `/verify-account`, `/recover-password`, `/verify-password-reset`, `/change-password`, `/oauth/callback`.
- Área abogado: `/onboarding`, `/cases`, `/cases/create`, `/cases/explorer`, `/clients`, `/clients/create`, `/clients/update/:id`, `/cases/:id`, `/cases/update/:id`, `/calendar`, `/tasks`, `/documents`, `/documents/:module/:id?`, `/finances`.

## Almacenamiento local
- Claves: `TOKEN_AUTH`, `USER_AUTH`, `ONBOARDING_COMPLETED`, `TEMPORARY_EMAIL`, `TEMPORARY_EMAIL_RESET`, `THEME_MODE`.
- No manejar directamente fuera de utilidades/componentes; usar constantes y seguir patrones existentes.

## Errores y seguridad
- No exponer secretos en código ni logs.
- Validar entradas con `zod`. Manejar errores mediante `react-query` y `sonner`.
- Nunca bypass del `axiosInstance` ni del interceptor.
