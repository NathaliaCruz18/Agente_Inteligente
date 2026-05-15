# Decisiones de Diseño

## Stack
- React + TypeScript + Vite: velocidad de desarrollo, DX moderna, soporte ESM y HMR estable.
- React Router: API clara para rutas anidadas y loaders futuros.
- React Query: gestión de estado remoto, caché, reintentos y sincronización.
- Axios: interceptores y configuración de cliente consistente.
- Zustand: estado global mínimo sin boilerplate.
- Tailwind + Radix: diseño consistente, accesible y rápido de componer.
- Testing: Vitest por rendimiento y compatibilidad Vite; Playwright para flujos end-to-end.

## Por qué estas decisiones
- Cohesión y modularidad: estructura por features facilita mantenimiento y escalabilidad.
- Contratos tipados y validaciones: reducen errores en integración y UI.
- Interceptores HTTP: punto único para auth, errores y baseURL.
- `react-query`: simplifica el manejo de estados de carga/error y caching.
- Tailwind: elimina CSS aislado y acelera prototipado manteniendo consistencia.

## Trade-offs
- Vite: requiere disciplina con `import.meta.env` y prefijos `VITE_*`.
- React Query: curva de aprendizaje en invalidaciones; preferible a manualidad con `useEffect`.
- Zustand: sin estructura estricta; usar con parcimonia y responsabilidad.
- Tailwind: clases largas; mitigar con componentes y utilidades.

## Prácticas acordadas
- Uso obligatorio de `axiosInstance` y `react-query` en servicios y hooks.
- Validación con `zod` en formularios e inputs críticos.
- Rutas centralizadas y layouts/guards para acceso.
- Notificaciones con `sonner`; iconos `lucide-react`.
- Claves de `localStorage` en `src/constants/local_storage`.
- Reglas ESLint: sin `any`, sin `console.log`, hooks correctamente usados.

## Futuras evoluciones
- Activar `ReactQueryDevtools` en entornos de desarrollo si es necesario.
- Extender E2E a escenarios de casos/documentos críticos.
- Añadir monitorización de rendimiento y errores en cliente.

