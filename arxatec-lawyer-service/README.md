# ARXATEC LAWYER SERVICE

## Overview

**Arxatec Lawyer Service** is a modular backend platform built with **Node.js**, **Express**, and **TypeScript**, following **Clean Architecture** and **Vertical Slice Design** principles to ensure scalability, maintainability, and clarity across all domains.

It powers the Arxatec ecosystem — a legal SaaS platform that connects clients and lawyers, provides AI-driven assistance, and manages legal workflows in real time.

---

## Core Features

- User authentication and authorization
- Case, client, and workspace management
- Real-time chat and notifications (Socket.IO)
- Caching and session handling with Redis
- File storage with AWS S3
- API documentation via Swagger
- Email delivery with Nodemailer
- AI summarization and legal assistance using **Google Gemini**

---

## Tech Stack

- **Node.js** v18+ (recommended v20)
- **Express.js** — HTTP framework
- **TypeScript** — strict typing and maintainability
- **Prisma ORM** — database layer (PostgreSQL)
- **Redis** — cache and sessions
- **Zod** — runtime schema validation
- **JWT / Bcrypt** — authentication & password hashing
- **Socket.IO** — real-time communication
- **AWS S3** — file uploads and storage
- **Nodemailer** — email delivery
- **Swagger** — API documentation
- **Google Gemini** — generative AI

---

## System Requirements

- **Node.js** v18+
- **PostgreSQL** 16+
- **Redis**
- **Docker** (optional, for local setup)

---

## Setup & Configuration

To set up and run the project in either development or production environments, please refer to the deployment documentation available [here](./docs/DEPLOYMENT.md).

---

## Database Management

| Command                   | Description                         |
| ------------------------- | ----------------------------------- |
| `npm run prisma:generate` | Generate Prisma client              |
| `npm run prisma:migrate`  | Create or apply database migrations |
| `npm run prisma:studio`   | Open Prisma Studio UI               |

---

## API Documentation

Swagger UI is available at:
➡️ **[http://localhost:3001/api-docs](http://localhost:3001/api-docs)**

---

## 📂 Documentation Index

Project overview for assistants: [`CLAUDE.md`](./CLAUDE.md). Further reference lives in [`docs/`](./docs):

| File                                      | Description                                              |
| ----------------------------------------- | -------------------------------------------------------- |
| [CLAUDE.md](./CLAUDE.md)                  | What this backend is and how it fits Arxatec             |
| [ARCHITECTURE.md](./docs/ARCHITECTURE.md) | Overview of the project’s structure and design decisions |
| [AGENTS.md](./AGENTS.md)                  | AI coding agents: structure, conventions, do/don’t       |
| [DECISIONS.md](./docs/DECISIONS.md)       | Key technical and architectural decisions                |
| [DEPLOYMENT.md](./docs/DEPLOYMENT.md)     | Deployment guide configuration                           |
| [ENV.md](./docs/ENV.md)                   | Environment guide configuration                          |

---

## Important Notes

- **Redis** is required for cache and session handling
- Always **backup your database** before running migrations in production
- **Gemini API key** must be configured in `.env`
- **Docker** simplifies local development of DB and Redis
- **Do not expose** `.env`, Prisma schema, or private keys publicly

---

## License

This project is licensed under the **Arxatec Proprietary License**.
All rights reserved © 2025 Arxatec.
