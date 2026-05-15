# Arxatec Lawyer Platform

Plataforma web para gestión integral de abogados: casos, clientes, calendario, documentos, tareas y finanzas.

## Tecnologías
- `React 19` + `TypeScript` sobre `Vite 7` (`@vitejs/plugin-react-swc`)
- `react-router-dom` para routing
- `@tanstack/react-query` + `axios` para datos
- `zustand` para estado global mínimo
- `tailwindcss` + Radix y componentes UI propios
- Tests con `vitest` y E2E con `Playwright`

## Documentación
- Arquitectura: `docs/ARCHITECTURE.md`
- Variables de entorno: `docs/ENV.md`
- Decisiones: `docs/DECISIONS.md`
- Despliegue: `docs/DEPLOY.md`
- Guía para agentes (AI): `AGENTS.md` (raíz del proyecto)

## Inicio rápido
- Desarrollo: `npm install` y `npm run dev` (ver `docs/ENV.md` para variables)
