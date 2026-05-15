# System Architecture

This project follows a **Vertical Slice Architecture**, incorporating a simplified variation of **Clean Architecture**. It is built using **Python** and **FastAPI**, designed for speed and modularity while maintaining a clear separation of concerns.

## Directory Structure

### Modules (`modules/`)

The core logic is organized into self-contained modules.

#### Ingest Module (`modules/ingest/`)

Handles data ingestion logic. It is divided into submodules to maintain isolation.

- **Structure:**
  - `documents/`: Handles document ingestion.
  - `messages/`: Handles message processing.
- **Components per Submodule:**
  - `controller.py`: Entry point for requests.
  - `repository.py`: Data access layer.
  - `router.py`: API route definitions.
  - `schemas.py`: Pydantic models for validation.
  - `service.py`: Business logic.
- **Design Rule:** Each submodule should ideally expose a single endpoint to keep logic focused and avoid complexity. We favor a functional programming style where appropriate for development velocity.

#### Infrastructure (`modules/infrastructure/`)

Contains implementations for external services and third-party integrations.

- **Integrations:** AWS S3, OpenAI Client, DeepSeek Client.
- **Pattern:** Singleton pattern is used for clients to ensure efficient resource management.

#### Configuration (`modules/config/`)

Manages application configuration.

- **Pattern:** Singleton pattern ensures consistent configuration access across the application.

#### Utilities (`modules/utils/`)

General-purpose utility services.

- **Structure:** Organized by domain, each containing a `service.py` with the specific logic.

---

## Storage Layer (`storage/`)

This project operates as a **RAG (Retrieval-Augmented Generation)** microservice, relying heavily on a vector database. The storage layer is structured to support evolution and versioning.

### Organization

The storage logic is divided by domain and versioned to ensure backward compatibility and smooth migrations.

#### Files (`storage/files/`)

- **Versions (`v1/`, `v2/`):**
  - `collection.py`: Defines collection constants and embedding configuration.
  - `model.py`: Defines the metadata structure (payload).
  - `store.py`: Implements the vector store logic.

#### Messages (`storage/messages/`)

- **Versions (`v1/`, `v2/`):**
  - `collection.py`: Collection definitions.
  - `model.py`: Metadata models.
  - `store.py`: Vector store implementation.

### Core Components

- **`migrations.py`**: Handles the creation and migration of collections.
  - _Note:_ Designed to migrate without deleting existing data. Exercise extreme caution in production environments.
- **`registry.py`**: Central registry for all vector collections.

### Versioning Strategy

**Why do we version storage?**
We version our storage schemas to allow the data structure to evolve without requiring the deletion or downtime of existing collections. This enables seamless migrations and backwards compatibility as the application grows.
