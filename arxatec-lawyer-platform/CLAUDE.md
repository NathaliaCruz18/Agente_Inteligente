# CLAUDE.md

**Arxatec Lawyer Platform** es la aplicación web principal para abogados: SPA en React 19 y Vite gestionando casos, clientes, calendario, tareas, documentos, finanzas, onboarding y áreas conectadas al asistente. Habla con **arxatec-lawyer-service** mediante Axios (instancia única con interceptores) y TanStack React Query; usa Socket.IO donde hay tiempo real.

Rutas con workspace, formularios con `react-hook-form` + Zod, UI con Tailwind y Radix. Detalles de arquitectura en `docs/ARCHITECTURE.md`. Para implementar features alineadas al stack y carpetas del proyecto, ver **`AGENTS.md`** en esta raíz.
