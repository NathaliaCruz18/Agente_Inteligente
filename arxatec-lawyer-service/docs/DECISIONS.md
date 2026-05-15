# Arxatec Technical Context

## **1. Technical Context**

### **Why Express instead of Fastify or NestJS?**

Our goal was to build something **simple, fast, and maintainable**. Express has a massive ecosystem, strong community support, and integrates easily with our frontend stack (React).
We intentionally avoided heavy frameworks like NestJS to maintain full control over the architecture and keep it flexible for future scaling.
If we do things right, the system should evolve quickly and last, rather than break within a year.

### **Why TypeScript over plain JavaScript?**

We chose TypeScript for **static typing**, **compile-time safety**, and **better communication between frontend and backend**.
It provides a layer of discipline that prevents many runtime errors.
We also value code cleanliness and predictability — TypeScript enforces both and aligns with our team's culture and long-term scalability goals.

---

## **2. Architecture**

### **Why Clean Architecture with Vertical Slices?**

We use a hybrid approach: **Clean Architecture + Vertical Slices**.
Clean Architecture ensures clear separation of concerns and aligns with the KISS principle (“Keep It Simple, Stupid”).

While this may sacrifice some DRY principles, it gives us **independent, modular, and fast-moving codebases**. Each module can evolve safely without breaking others.

Vertical Slices bring clarity: for example, the `inventory` module contains all related submodules (like `inventory/products`, `inventory/categories`, etc.) within the same folder.
This makes the structure intuitive, scalable, and easier to navigate even for large modules.

### **How are inter-module dependencies handled?**

If a module depends on another, it simply imports the shared service.
Shared logic lives in the `shared/` directory, avoiding circular dependencies.
At the moment (as of October 31, 2025), a dependency injection layer isn’t necessary.

---

## **3. Persistence and Database**

### **Why Prisma over TypeORM or Sequelize?**

Prisma offers **centralized schema management**, **excellent TypeScript support**, and a **clean developer experience**.
We don’t couple business logic directly to Prisma — instead, we use **mappers** to keep flexibility and independence.
Prisma also integrates seamlessly with PostgreSQL, our chosen database.

### **How are migrations and seeds managed?**

We handle environments carefully:

- **Development:** run seeds freely for testing and iteration.
- **Production:** strict control to avoid impacting live user data.
  To populate data, always run:

```bash
npm run seed:dev
# or
npm run seed:prod
```

---

## **4. Infrastructure**

### **Why PostgreSQL + Redis?**

PostgreSQL provides **reliability, relational integrity, and strong community support** — perfect for our stack.
Redis complements it as a **fast, in-memory store** for caching and temporary session data, improving performance.

### **Do you use Redis for caching only, or also for pub/sub or queues?**

Currently, Redis is used **only as cache**, but it’s part of our roadmap to extend it for **pub/sub and event queues** (especially with Socket.IO).

---

## **5. External Integrations**

### **Why AWS S3 instead of Google Cloud Storage or Supabase Storage?**

AWS S3 offers **strong security**, **reliability**, and **cost efficiency**.
It also supports **directory-based organization**, **public/private access control**, and **easy future integration with CDNs (e.g., Cloudflare)**.
While migration would take effort, it remains a portable and trusted solution.

### **Why Google Gemini instead of OpenAI or Anthropic?**

Gemini provides a **lightweight SDK**, **competitive pricing**, and **native integration with other Google tools**.
It fits our use case for scalable, cost-effective AI while maintaining solid performance.

---

## **6. Security and Authentication**

### **Why integrate Passport with Google and Facebook?**

Passport simplifies **OAuth2-based authentication** with **clear and secure implementations** for Google and Facebook.
It allows users to sign in quickly with minimal custom code.

### **How do you protect sensitive endpoints and manage roles (lawyer/client)?**

We use dedicated middlewares:

- `authenticate_token_cookie` → for Google & Facebook logins.
- `authenticate_token_jwt` → for JWT or email/password login.

Utility functions in `authenticate_user` handle access control and throw appropriate errors based on user roles.

---

## **7. Developer Experience**

### **Why configure ESLint and Prettier manually instead of using prebuilt configs?**

We prefer **full control** over linting and formatting rules to keep the codebase clean and predictable.
Manual setup ensures consistent standards across all modules.

### **What do strict linting rules enforce?**

- No unused variables
- No `any` types
- No `console.log` in production

This ensures **clarity, performance, and maintainability**.

Run linting with:

```bash
npm run lint
```

Fix all issues before committing.

---

## **8. Deployment and Maintenance**

### **Where is the service deployed?**

We use our **own VPS server** for full control over deployment, monitoring, and cost management.

### **Why a monorepo instead of microservices?**

A **monorepo** lets us move faster, share types and utilities, and maintain consistent workflows.
Microservices may come later as the system grows in scale and complexity.

---

## **9. Project Philosophy**

Our guiding principles:

- **Speed**
- **Clarity**
- **Scalability**
- **Discipline**
- **Teamwork**
- **Communication**
- **Respect**
- **Overdelivery**
- **Continuous Improvement**

We aim to build software that is not just efficient — but **long-lasting, understandable, and human-driven**.
