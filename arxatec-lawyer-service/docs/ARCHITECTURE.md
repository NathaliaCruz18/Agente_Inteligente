# Project Architecture

This project follows a **Vertical Slice Architecture** combined with principles of **Clean Architecture**, designed for scalability, maintainability, and clear separation of concerns.

Each module is autonomous — owning its domain logic, routes, controllers, schemas, and repositories — to ensure modular independence and easy extensibility.

---

## Module Organization

All modules are located under the `modules/` directory.
There are two architectural levels:

### 1. Domain Modules

Used when a module groups multiple related submodules.
Example: `inventory` contains `product`, `sales`, and `brand`.

```
modules/
├── inventory/
│   ├── product/
│   │   ├── create/
│   │   │   ├── data/
│   │   │   │   └── create.repository.ts
│   │   │   ├── presentation/
│   │   │   │   ├── create.controller.ts
│   │   │   │   ├── create.service.ts
│   │   │   │   └── create.routes.ts
│   │   │   └── domain/
│   │   │       ├── create.payload.ts
│   │   │       ├── create.schema.ts
│   │   │       └── create.types.ts
│   │   ├── delete/
│   │   ├── update/
│   │   ├── get/
│   │   └── get_list/
│   ├── sales/
│   └── brand/
└── users/
```

### 2. Feature Modules

Used when a module is self-contained and does not require submodules.
Example: `inventory` with direct endpoint definitions.

```
modules/
└── inventory/
    ├── create/
    │   ├── data/
    │   │   └── create.repository.ts
    │   ├── presentation/
    │   │   ├── create.controller.ts
    │   │   ├── create.service.ts
    │   │   └── create.routes.ts
    │   └── domain/
    │       ├── create.payload.ts
    │       ├── create.schema.ts
    │       └── create.types.ts
    ├── delete/
    ├── update/
    ├── get/
    └── get_list/
```

---

## Internal Slice Structure

Each endpoint follows a clear five-layer structure:

| Layer            | Folder          | Description                                                                                            |
| ---------------- | --------------- | ------------------------------------------------------------------------------------------------------ |
| **Presentation** | `/presentation` | Contains `controller`, `routes`, and `service`. Handles validation, orchestration, and HTTP responses. |
| **Data**         | `/data`         | Contains the `repository`, which manages database persistence and access.                              |
| **Domain**       | `/domain`       | Defines `types`, `schemas`, and `payloads` to isolate domain rules from infrastructure concerns.       |
| **Docs**         | `/docs`         | Swagger or YAML documentation for the specific endpoint.                                               |
| **Utils**        | `/utils`        | Logical helper functions used by this endpoint only.                                                   |

---

## Global Project Structure

Beyond modules, the root structure includes configuration, documentation, and global utilities that ensure consistent application behavior.

```
.
├── docs/                 # Documentation: architecture, APIs, deployment, etc.
├── prisma/               # Prisma schema and database configuration.
├── public/               # Static files and templates (emails, verifications, etc.)
├── src/                  # Main application source code.
│   ├── app/              # Core app setup and initialization.
│   ├── config/           # Global configurations (email, Prisma, passport, sockets, etc.)
│   ├── constants/        # Shared constants (endpoints, messages, regex, paths).
│   ├── docs/             # Internal API docs or Swagger setup.
│   ├── infrastructure/   # Infrastructure code (AWS, JWT, mappers, external services).
│   ├── middlewares/      # Authentication, CORS, logging, and error handling middlewares.
│   ├── routes/           # Centralized route registration.
│   ├── seed/             # Database seeding scripts and sample data.
│   ├── types/            # TypeScript type definitions.
│   └── utils/            # Global utility functions.
├── .editorconfig         # Editor settings for consistent style.
├── .env                  # Local environment variables.
├── .env.sample           # Environment variable template.
├── .gitignore            # Files ignored by Git.
├── .prettierrc           # Prettier formatting configuration.
├── docker-compose.yml    # Docker multi-container configuration.
├── eslint.config.js      # ESLint configuration.
├── LICENSE               # Project license.
├── package-lock.json     # Locked dependency versions.
├── package.json          # Project manifest and scripts.
├── README.md             # General overview and usage guide.
└── tsconfig.json         # TypeScript compiler configuration.
```

---

## Architectural Rules

1. **One endpoint, one responsibility.**
   Each slice handles a single, isolated concern. If complexity grows, create a new slice.

2. **No `any` types.**
   Explicit or properly inferred types are mandatory.

3. **No unauthorized cross-module access.**
   Modules must not directly access another module’s repositories or schemas.
   Interactions should occur through exposed service interfaces or controllers.

4. **Validation belongs in the controller.**
   The service should receive already-validated data.

5. **No `console.log` in production.**
   Use **Pino** for structured logging.
   Logs can be integrated with Datadog, Logtail, or AWS CloudWatch.

6. **Document every endpoint.**
   Swagger or `/docs` entries are required for every new feature.

7. **Lint and format before committing.**

   ```bash
   npm run lint
   npm run format
   ```

8. **Reuse existing utilities.**
   Place common helpers in `src/utils` and avoid logic duplication.

9. **Follow strict naming conventions.**
   Files must follow the endpoint name pattern:

   ```
   create.routes.ts
   create.service.ts
   create.repository.ts
   create.schema.ts
   ```

10. **Choosing between Feature and Domain:**
    - If the module has multiple related submodules → **Domain**
    - If it stands alone → **Feature**
