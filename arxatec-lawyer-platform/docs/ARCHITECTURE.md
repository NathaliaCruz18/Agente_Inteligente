# Arquitectura

## Visión general
- SPA modular en React + TypeScript, construida con Vite.
- Enrutamiento con `react-router-dom` y layouts/guards (Auth, Core, Onboarding, Sidebar).
- Capa de datos con `axios` + interceptores y caché/estado remoto con `@tanstack/react-query`.
- Estado global mínimo con `zustand`.
- Validación de datos con `zod` y formularios con `react-hook-form`.
- UI con componentes propios y Radix; estilos con `tailwindcss`.
- Testing unitario con `vitest` y E2E con `Playwright`.

## Principios
- Separación por dominios/feature: cada módulo encapsula `components`, `pages`, `schemas`, `services`, `types`.
- Contratos tipados end-to-end: tipos de request/response y validación mediante `zod`.
- Capa de servicio centralizada: `axiosInstance` con `baseURL` y token en `Authorization`.
- Datos reactivos: consultas y mutaciones con `react-query`, sin `useEffect` manual para llamadas.
- UI coherente y accesible: reutilizar librería interna y patrones de estados (carga, error, vacío).
- Configuración explícita: variables `VITE_*` en `src/config/env`, claves de `localStorage` en `src/constants`.

## Flujo de ejecución
1. El usuario navega a una ruta registrada en `createBrowserRouter`.
2. Layouts/guards verifican autenticación y seleccionan diseño.
3. Los componentes disparan consultas/mutaciones vía `react-query`.
4. Los servicios usan `axiosInstance` (interceptors añaden token y mapean errores).
5. La UI refleja estados (`loading`, `error`, `success`) y notifica con `sonner`.

## Do
- Usar `axiosInstance` y `react-query` para toda interacción con API.
- Validar formularios con `zod` y `react-hook-form`.
- Mantener tipos y schemas cerca del feature.
- Reutilizar componentes de `src/components/ui` y estilos tailwind.
- Centralizar claves en `src/constants/local_storage` y respetar alias `@`.
- Escribir tests de servicios y componentes; E2E en Playwright para flujos críticos.

## Don't
- No usar `fetch` directo ni crear clientes HTTP alternativos.
- No realizar llamadas a API dentro de `useEffect` sin `react-query`.
- No introducir `any` ni silenciar tipos.
- No duplicar estilos UI o romper la consistencia visual.
- No manipular `localStorage` con claves ad-hoc; usar constantes.
- No loguear secretos ni información sensible.

## Estructura recomendada de features
- `types`: contratos de dominio.
- `schemas`: validaciones `zod`.
- `services`: acceso HTTP con `axiosInstance`.
- `hooks`: `useQuery`/`useMutation` envolviendo servicios.
- `components`: UI reutilizable del feature.
- `pages`: composición y routing.

