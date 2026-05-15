# Agent Guide: Feature Implementation & Coding Standards

This document serves as the primary directive for AI agents and developers contributing to the **Arxatec Lawyer Assistant** backend. Follow these guidelines strictly to maintain architectural integrity and code quality.

## 1. Project Context

- **Type**: RAG (Retrieval-Augmented Generation) Microservice.
- **Stack**: Python 3.14+, FastAPI, LangChain, Qdrant (Vector DB).
- **Architecture**: Vertical Slice Architecture with a simplified Clean Architecture variation.
- **Dependency Manager**: Poetry.

## 2. Architectural Principles

### Vertical Slices

- Logic is organized by **features/modules** rather than technical layers.
- **Path**: `app/modules/`
- **Core Modules**:
  - `ingest/`: Data ingestion (documents, messages).
  - `infrastructure/`: External clients (S3, OpenAI, DeepSeek).
  - `config/`: App configuration.
  - `utils/`: Shared utilities.

### The "One Endpoint" Rule

- **Constraint**: Each submodule (e.g., `modules/ingest/documents`) should ideally expose **only one main endpoint**.
- **Goal**: Keep logic isolated, focused, and fast to develop.
- **Style**: Prefer **functional programming** for service logic over complex class hierarchies, except where Singletons are strictly necessary (Infrastructure).

## 3. Implementation Workflow

When asked to "create a feature", follow this strict file structure within the module:

1.  **`schemas.py`**: Define Pydantic models for Input (Request) and Output (Response).
2.  **`repository.py`**: Handle database/storage interactions (Qdrant, S3).
3.  **`service.py`**: Implement the business logic (Pure functions preferred).
4.  **`controller.py`**: Handle HTTP request/response logic.
5.  **`router.py`**: Define the FastAPI APIRouter and endpoint.

### Example: Adding a new Ingestion Source

If creating `modules/ingest/email/`:

- Create `schemas.py` defining `EmailPayload`.
- Create `service.py` with `def process_email(...)`.
- Create `controller.py` calling the service.
- Create `router.py` registering `/ingest/email`.

## 4. Storage & Vector Database (Qdrant)

- **Location**: `app/storage/`
- **Versioning is Mandatory**: Never modify an existing collection structure directly in production.
  - **Wrong**: Modifying `storage/files/v1/model.py`.
  - **Right**: Create `storage/files/v2/` and implement the new structure there.
- **Migrations**: Use `storage/migrations.py` to create new collections non-destructively.

## 5. Infrastructure & External Services

- **Do not instantiate clients directly.**
- Use existing Singletons in `modules/infrastructure/`.
  - **S3**: `infrastructure.s3.client`
  - **OpenAI/DeepSeek**: `infrastructure.openai.client` / `infrastructure.deepseek.client`

## 6. Coding Standards & Quality

- **Typing**: Python type hints are **mandatory** for all function arguments and return values.
- **Docstrings**: Required for all public modules, functions, and classes.
- **Error Handling**:
  - Do not suppress errors silently.
  - Use custom exceptions or FastAPI `HTTPException`.
- **Linting**: Code must pass `ruff` and `mypy` checks.
  - Run: `poetry run ruff check app --fix`
  - Run: `poetry run mypy app`

## 7. Configuration

- Load environment variables via `modules/config/`.
- Refer to `docs/ENV.md` for required keys (`AWS_...`, `QDRANT_URL`, `..._API_KEY`).

---

**Directive for Agents**:
Before generating code, verify if a similar pattern exists in `modules/ingest` or `storage/` and mimic the structure. Prioritize code readability and type safety.
