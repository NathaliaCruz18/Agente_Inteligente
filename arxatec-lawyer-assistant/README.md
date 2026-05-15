# Arxatec Lawyer Assistant

This project is the backend for the Arxatec legal assistant. It is built with **FastAPI** and uses advanced RAG (Retrieval-Augmented Generation) technologies to process and query legal documents.

## Main Technologies

- **Python 3.14+**: Base language.
- **FastAPI**: Modern and fast web framework.
- **LangChain**: Framework for LLM orchestration.
- **DeepSeek & OpenAI**: Language models and embeddings.
- **Qdrant**: Vector database for semantic search.
- **AWS S3**: Document storage.
- **Unstructured & PyTesseract**: Text processing and extraction (OCR).

## Prerequisites

Ensure you have the following installed before starting:

- **Python** (version 3.14.2 recommended).
- **Poetry**: Dependency manager (`pip install poetry`).
- **Docker & Docker Compose**: To run the Qdrant vector database.
- **Tesseract OCR**: Required for image/PDF processing.
  - _macOS_: `brew install tesseract`
  - _Linux_: `sudo apt-get install tesseract-ocr`
  - _Windows_: Download official installer.

## Installation

1. **Clone the repository:**

   ```bash
   git clone <repository-url>
   cd arxatec-lawyer-assistant
   ```

2. **Configure the virtual environment and install dependencies:**

   ```bash
   poetry install
   ```

   > This will create a virtual environment in `.venv` and install all necessary libraries.

3. **Activate the virtual environment (Optional if using `poetry run`):**

   ```bash
   source .venv/bin/activate  # macOS/Linux
   # .venv\Scripts\activate   # Windows
   ```
4. **Run the seed **

   ```bash
   poetry run python -m app.seed.main
   ```

## Configuration

Create a `.env` file in the project root based on `.env.sample`. The app depends on **Qdrant** (vector database), **AWS S3**, and the LLM/embedding API keys. For the full list of variables and their descriptions, see **[docs/ENV.md](docs/ENV.md)**.

Minimum for local development:

```ini
# AWS S3 (File Storage)
AWS_BUCKET_NAME=your_bucket
AWS_BUCKET_REGION=your_region
AWS_KEY_ACCESS=your_access_key
AWS_KEY_ACCESS_SECRET=your_secret_key

# LLM & Embeddings
DEEPSEEK_API_KEY=your_deepseek_api_key
OPENAI_API_KEY=your_openai_api_key

# Qdrant (Vector Database)
# If using local docker: http://localhost:6333
QDRANT_URL=http://localhost:6333
```

## Execution

### 1. Start external services (Qdrant)

Use Docker Compose to start the vector database:

```bash
docker-compose up -d
```

### 2. Start the application

To start the development server:

```bash
poetry run fastapi dev

or

poetry run uvicorn app.main:app --reload
```

The API will be available at `http://127.0.0.1:8000/docs`.

### Production

For production deployment (Gunicorn, PM2 on a VPS, database and env setup), see **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**. Ensure the database (Qdrant) and all services are running and that you have read **[docs/ENV.md](docs/ENV.md)** for environment variables.

## Development Guide

### Code Quality and Formatting

It is mandatory to keep the code clean and typed. Run the following commands before committing:

1.  **Formatting and Linting (Ruff):**

    ```bash
    poetry run ruff check app --fix
    ```

2.  **Type Checking (Mypy & Pyright):**
    ```bash
    poetry run mypy app
    poetry run pyright app
    ```

### Recommended VS Code Extensions

- **Ruff**: For fast linting and formatting.
- **Python**: Static type checking for Python.
- **Python**: Official support.
- **Python Debugger**: Debugger support.
- **Back Formatter**: Formatting support for Python.
- **Mypy Type Checker**: For real-time type alerts.
- **Even Better TOML**: For editing `pyproject.toml`.

## Project Structure

- `app/`: Main source code.
  - `modules/`: Business logic divided by domains (assistant, ingest, health).
  - `infrastructure/`: External clients (AWS, OpenAI, DeepSeek).
  - `storage/`: Database management and migrations.
  - `utils/`: Text processing and chunking utilities.
- `docs/`: Detailed architecture and API documentation.

## Additional Documentation

- **[CLAUDE.md](CLAUDE.md)**: What this service is and how it fits Arxatec.
- **[AGENTS.md](AGENTS.md)**: Conventions for AI-assisted development (slices, storage versioning, quality).

Check the `docs/` folder for more details:

- **[ENV.md](docs/ENV.md)**: Environment variables (read this for local and production setup).
- **[DEPLOYMENT.md](docs/DEPLOYMENT.md)**: Production deployment (Gunicorn, PM2, DB and services).
- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)**: System architecture.
- **[API.md](docs/API.md)**: Endpoint documentation.
