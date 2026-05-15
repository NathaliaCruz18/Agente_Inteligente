# Environment Configuration (`.env`)

This document explains all the environment variables required by **Arxatec Service**, covering server setup, databases, integrations, and third-party services.

> Keep your `.env` file private.
> Do not commit or expose it publicly.
> Each environment (development, staging, production) should have its own `.env` file.

---

## Core Environment

| Variable      | Description                                                                    |
| ------------- | ------------------------------------------------------------------------------ |
| `ENVIRONMENT` | Custom environment flag (`development`, `staging`, `production`).              |
| `NODE_ENV`    | Standard Node.js mode (`development` or `production`).                         |
| `TIMEZONE`    | Default timezone for all date and scheduling operations (e.g. `America/Lima`). |

---

## Server Configuration

| Variable     | Description                                                       |
| ------------ | ----------------------------------------------------------------- |
| `PORT`       | Port on which the HTTP server runs. Default: `3001`.              |
| `APP_URL`    | Base URL of the backend service (e.g. `https://api.arxatec.com`). |
| `SOCKET_URL` | WebSocket endpoint used by clients for real-time communication.   |

---

## Database (PostgreSQL with Prisma)

| Variable       | Description                                                           |
| -------------- | --------------------------------------------------------------------- |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma and the application.      |
| `DIRECT_URL`   | Optional direct connection string used for migrations or maintenance. |

---

## Redis Configuration

| Variable    | Description                                                      |
| ----------- | ---------------------------------------------------------------- |
| `REDIS_URL` | Redis connection string used for caching and session management. |

---

## Assistant (Google Gemini)

| Variable            | Description                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `ASSISTANT_API_KEY` | API key for Google Gemini integration, enabling AI-powered summaries and context-aware assistance. |

---

## Authentication (JWT)

| Variable     | Description                                                             |
| ------------ | ----------------------------------------------------------------------- |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens. Must be long and secure. |

---

## AWS Configuration

| Variable                | Description                                      |
| ----------------------- | ------------------------------------------------ |
| `AWS_BUCKET_NAME`       | Name of the AWS S3 bucket used for file storage. |
| `AWS_BUCKET_REGION`     | AWS region of the S3 bucket.                     |
| `AWS_KEY_ACCESS`        | AWS access key ID for S3 authentication.         |
| `AWS_KEY_ACCESS_SECRET` | AWS secret access key for S3 authentication.     |

---

## Email Configuration

| Variable         | Description                                             |
| ---------------- | ------------------------------------------------------- |
| `EMAIL_ADMIN`    | Administrator email address used for outgoing messages. |
| `EMAIL_PASSWORD` | Password or app-specific key for the admin email.       |
| `SMTP_HOST`      | SMTP server host.                                       |
| `SMTP_PORT`      | SMTP server port (usually `465` or `587`).              |

---

## Frontend Integration

| Variable    | Description                                   |
| ----------- | --------------------------------------------- |
| `FRONT_URL` | Base URL of the Arxatec frontend application. |

---

## Google OAuth

| Variable               | Description                               |
| ---------------------- | ----------------------------------------- |
| `GOOGLE_CLIENT_ID`     | Google OAuth client ID.                   |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret.               |
| `GOOGLE_CALLBACK_URL`  | Authorized callback URL for Google login. |
| `GOOGLE_DRIVE_CLIENT_ID` | OAuth client ID dedicado a Google **Drive** (puede ser el mismo proyecto que login u otro). |
| `GOOGLE_DRIVE_CLIENT_SECRET` | OAuth client secret de Drive. |
| `GOOGLE_DRIVE_CALLBACK_URL` | Debe ser **exactamente** la URL del callback de Drive en este API (ej. local: `http://localhost:3001/api/v1/folders/google/callback`). No uses el callback de login (`/auth/login/google/callback`). Debe estar autorizado en Google Cloud para el **mismo** cliente que `GOOGLE_DRIVE_CLIENT_ID`. |

---

## Facebook OAuth

| Variable                 | Description                                 |
| ------------------------ | ------------------------------------------- |
| `FACEBOOK_CLIENT_ID`     | Facebook OAuth client ID.                   |
| `FACEBOOK_CLIENT_SECRET` | Facebook OAuth client secret.               |
| `FACEBOOK_CALLBACK_URL`  | Authorized callback URL for Facebook login. |

---

## Microsoft OAuth (Entra ID / cuenta Microsoft)

| Variable                  | Description |
| ------------------------- | ----------- |
| `MICROSOFT_CLIENT_ID`     | Application (client) ID del registro en Azure Portal / Entra ID. |
| `MICROSOFT_CLIENT_SECRET` | Client secret del registro. |
| `MICROSOFT_CALLBACK_URL`  | URL de callback **del backend** autorizada en el registro; debe coincidir exactamente (ej. `https://api.example.com/api/v1/auth/login/microsoft/callback` o local `http://localhost:3001/api/v1/auth/login/microsoft/callback`). |
| `MICROSOFT_TENANT`        | (Opcional) Tenant: `common` (por defecto si se omite), `organizations`, `consumers`, o GUID del tenant. Controla qué cuentas pueden iniciar sesión. |

El frontend también necesita `FRONTEND_URL` para construir la redirección tras el login (misma ruta que Google: `/oauth/callback`).

---

## Swagger Authentication

| Variable       | Description                                                 |
| -------------- | ----------------------------------------------------------- |
| `SWAGGER_USER` | Username for accessing the protected Swagger documentation. |
| `SWAGGER_PASS` | Password for accessing the protected Swagger documentation. |
