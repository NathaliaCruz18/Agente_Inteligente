# API Endpoints Overview

This document provides a structured overview of all available API endpoints for the **Arxatec Lawyer Assistant**. Endpoints are grouped by feature for clarity.

---

## 1. Files

| Method | Endpoint        | Description                   |
| ------ | --------------- | ----------------------------- |
| POST   | `/files/query`  | Question about file storage   |
| POST   | `/files/ingest` | Ingests a file in vectorstore |

---

## 2. Entity

| Method | Endpoint                | Description                                  |
| ------ | ----------------------- | -------------------------------------------- |
| POST   | `/entity/detect-ingest` | Detects legal entities from file vectorstore |

---

## 2. Entity

| Method | Endpoint                  | Description                                  |
| ------ | ------------------------- | -------------------------------------------- |
| POST   | `/timeline/detect-ingest` | Detects legal timeline from file vectorstore |

---

## 3. Health

| Method | Endpoint  | Description         |
| ------ | --------- | ------------------- |
| GET    | `/health` | Service healthcheck |

---

## 4. Messages

| Method | Endpoint           | Description                     |
| ------ | ------------------ | ------------------------------- |
| POST   | `/messages/ingest` | Ingest a message in vectorstore |

---

## 5. Assistant

| Method | Endpoint           | Description         |
| ------ | ------------------ | ------------------- |
| POST   | `/assistant/query` | Ask a case question |
