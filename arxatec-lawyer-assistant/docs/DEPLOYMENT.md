# Production Deployment (FastAPI)

Guide for deploying **Arxatec Lawyer Assistant** to production with FastAPI, Gunicorn, and (optionally) PM2 on a VPS.

---

## Prerequisites

Before deploying, ensure you have:

- **Database**: An accessible **Qdrant** instance (local with Docker, VPS, or Qdrant Cloud). The app depends on Qdrant for vector storage.
- **Environment variables**: All required variables set in the production environment. See **[docs/ENV.md](ENV.md)** for the full list (AWS, LLM, Qdrant, sync tokens, etc.).
- **Poetry** and dependencies installed (`poetry install --no-dev` in production).
- **Tesseract OCR** installed on the server if you use text extraction from images/PDFs.

---

## External Services (DB and Storage)

- **Qdrant**: Must be running and reachable at the URL set in `QDRANT_URL`. Locally you can use `docker-compose up -d`; in production use a dedicated instance or Qdrant Cloud.
- **AWS S3**: Bucket and credentials configured as per [ENV.md](ENV.md).
- After deploying, run the Qdrant collection migrations (see below).

---

## Production Command (Gunicorn + Uvicorn)

The application is served in production with **Gunicorn** using **Uvicorn** workers (ASGI):

```bash
poetry run gunicorn app.main:app -k uvicorn.workers.UvicornWorker -w 4 -b 0.0.0.0:8000
```

- `-k uvicorn.workers.UvicornWorker`: ASGI worker for FastAPI.
- `-w 4`: 4 workers (adjust based on server CPUs).
- `-b 0.0.0.0:8000`: listen on all interfaces on port 8000.

Ensure the environment (`.env` or system variables) is loaded where you run this command, and that **QDRANT_URL** and the rest of the variables point to production services. Read **[docs/ENV.md](ENV.md)** so you don’t miss any.

---

## VPS Deployment with PM2

To keep the process running and manage restarts on a VPS, you can use **PM2** by running the project’s virtualenv Gunicorn binary.

Example (project path on server: `/var/www/arxatec-lawyer/arxatec-lawyer-assistant`):

```bash
pm2 start /var/www/arxatec-lawyer/arxatec-lawyer-assistant/.venv/bin/gunicorn \
  --name "arxatec-server" \
  --interpreter python3 \
  -- app.main:app -k uvicorn.workers.UvicornWorker -w 4 -b 0.0.0.0:8000
```

- Adjust the project and `.venv` paths to match your server.
- PM2 will use the system `python3`; the `gunicorn` executable inside `.venv` already uses the virtualenv interpreter.
- To load variables from a `.env` in production, you can use `pm2 start ... --env-file .env` (depending on version) or export the variables in the environment before starting PM2.

Useful PM2 commands:

```bash
pm2 status              # Process status
pm2 logs arxatec-server  # Logs
pm2 restart arxatec-server
pm2 stop arxatec-server
```

---

## Qdrant Migrations

After deploying, create the required collections in Qdrant by running the migrations (with the same environment and production `QDRANT_URL`):

```bash
poetry run python -m app.storage.migrations
```

Run this once per environment (or when new collections are added to the codebase).

---

## Summary

| Task                  | Command / Action                                                                         |
| --------------------- | ---------------------------------------------------------------------------------------- |
| Environment variables | Configure per [ENV.md](ENV.md)                                                           |
| Qdrant and S3         | Available and reachable from the server                                                  |
| Qdrant migrations     | `poetry run python -m app.storage.migrations`                                            |
| Start in production   | `poetry run gunicorn app.main:app -k uvicorn.workers.UvicornWorker -w 4 -b 0.0.0.0:8000` |
| Start on VPS with PM2 | `pm2 start .../gunicorn --name "arxatec-server" -- ...` (see full command above)         |
