# Environment Variables Configuration

This document outlines the required environment variables for the **Arxatec Lawyer Assistant**. Ensure these are set in your `.env` file (local dev) or your deployment environment.

---

## AWS Configuration (S3)

Configuration for Amazon S3 bucket access.

- `AWS_BUCKET_NAME`: Name of the S3 bucket.
- `AWS_BUCKET_REGION`: AWS region where the bucket is hosted.
- `AWS_KEY_ACCESS`: AWS Access Key ID.
- `AWS_KEY_ACCESS_SECRET`: AWS Secret Access Key.

---

## AI Model Providers

API keys for LLM providers used by the assistant.

### DeepSeek
- `DEEPSEEK_API_KEY`: API key for DeepSeek LLM services.

### OpenAI
- `OPENAI_API_KEY`: API key for OpenAI (commonly used for embeddings or fallback models, depending on your setup).

### Cohere
- `COHERE_API_KEY`: API key for [Cohere](https://docs.cohere.com/docs/cohere-embed) (`embed-v4.0` en los vector stores de Qdrant).

### Groq
- `GROQ_API_KEY`: API key for Groq (used for chat/completions when provider is `groq`).

---

## Vector Database (Qdrant)

Connection details for the Qdrant vector database.

- `QDRANT_URL`: URL endpoint for the Qdrant instance (cloud or local), e.g. `http://localhost:6333`.

---

## Service Integration

Variables used to sync entities from the assistant to the Arxatec Service.

- `ASSISTANT_SYNC_TOKEN`: Shared secret token used for internal auth (`x-assistant-token` header).
- `ARXATEC_SERVICE_URL`: Base URL of the Arxatec Service (e.g. `http://localhost:3001`).