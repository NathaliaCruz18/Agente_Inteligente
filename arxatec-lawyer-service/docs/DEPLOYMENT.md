# Deployment Guide

This document explains how to deploy **Arxatec Service** in both **development** and **production** environments, including setup, database seeding, linting, and monitoring.

---

## 1. Prerequisites

Before running the project, ensure you have the following installed:

- **Node.js** v18 or higher (recommended: v20)
- **Docker** and **Docker Compose**
- **PostgreSQL** (if running without Docker)
- **Redis** (if running without Docker)
- A valid `.env` file (see [`./ENV.md`](./ENV.md) for configuration details)

---

## 2. Development Environment

### Step 1: Clone the repository

```bash
git clone https://github.com/Arxatec/arxatec-service.git
cd arxatec_service
```

### Step 2: Install dependencies

```bash
npm install
```

### Step 3: Configure environment variables

Create a `.env` file based on the structure described in [`docs/ENV.md`](./ENV.md).
Make sure all required keys (database, Redis, AWS, JWT, etc.) are properly defined.

### Step 4: Start services with Docker

Start **PostgreSQL** and **Redis** using Docker Compose:

```bash
docker compose up -d
```

If using the custom file:

```bash
docker compose -f docker-compose.arxatec.yml up -d
```

### Step 5: Run migrations

```bash
npx prisma migrate dev --name init
```

### Step 6: Seed the database

This step is **mandatory** to populate essential data such as roles, default users, and configuration settings:

```bash
npm run seed:dev
```

### Step 7: Start the development server

```bash
npm run dev
```

Server:

```
http://localhost:3001
```

Swagger docs:

```
http://localhost:3001/api-docs
```

---

## 3. Production Environment

### Step 1: Build the project

```bash
npm run build
```

### Step 2: Start production containers

```bash
docker compose -f docker-compose.arxatec.yml up -d
```

### Step 3: Run database migrations

```bash
npx prisma migrate deploy
```

### Step 4: Seed the production database

You **must** execute the production seed to initialize essential data:

```bash
npm run seed:prod
```

### Step 5: Start the application

```bash
npm start
```

Server:

```
http://<YOUR_SERVER_IP>:3001
```

---

## 4. Linting and Code Quality

Linting is configured with **ESLint** and **TypeScript** integration.

### Run Lint

```bash
npm run lint
```

If errors appear, fix them before committing.
The rules enforce:

- No unused variables
- No `any` types
- No `console.log` statements in production code

---

## 5. Environment Overview

- **Development:** Hot-reloading with `tsx watch`.
- **Production:** Compiled TypeScript in `dist/`.
- **Database:** PostgreSQL v15+ with persistent volume `postgres_data`.
- **Cache:** Redis v7-alpine with persistent volume `redis_data`.
- **Seeds:** Always run the corresponding seed command after any migration or reset.

---

## 6. Available Commands

| Command                   | Description                 |
| ------------------------- | --------------------------- |
| `npm run dev`             | Run in development mode     |
| `npm run build`           | Compile TypeScript          |
| `npm start`               | Run in production           |
| `npm run prisma:generate` | Generate Prisma client      |
| `npm run prisma:migrate`  | Create and apply migrations |
| `npm run prisma:studio`   | Open Prisma Studio          |
| `npm run seed:dev`        | Seed development database   |
| `npm run seed:prod`       | Seed production database    |

---

## 7. Notes

- Always run **seeds** after applying new migrations or setting up a new environment.
- Back up your database before deploying to production.
- Ensure `ASSISTANT_API_KEY` is configured for Gemini AI.
- Docker simplifies setup for local PostgreSQL and Redis environments.

---

## 8. Logs and Monitoring

**Pino** is used for structured logging.

- In **development**, logs are prettified via `pino-pretty`.
  You can adjust logging configuration inside the initialization layer of the server or logging utility.
