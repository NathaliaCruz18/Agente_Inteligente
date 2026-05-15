# API Endpoints Overview

This document provides a structured overview of all available API endpoints for Arxatec Service. Endpoints are grouped by feature for clarity.

---

## 1. Authentication

### Registration

| Method | Endpoint                            | Description              |
| ------ | ----------------------------------- | ------------------------ |
| POST   | `/api/v1/auth/register/request`     | Request registration     |
| POST   | `/api/v1/auth/register/verify-code` | Verify registration code |
| POST   | `/api/v1/auth/register/resend`      | Resend registration code |

### Login

| Method | Endpoint                             | Description                  |
| ------ | ------------------------------------ | ---------------------------- |
| POST   | `/api/v1/auth/login`                 | Login with email/password    |
| GET    | `/api/v1/auth/login/google`          | Start Google login           |
| GET    | `/api/v1/auth/login/google/callback` | Google OAuth callback        |
| POST   | `/api/v1/auth/login/google`          | Login using Google token     |
| GET    | `/api/v1/auth/login/google/me`       | Get current Google user info |

### Password Reset

| Method | Endpoint                                  | Description                 |
| ------ | ----------------------------------------- | --------------------------- |
| POST   | `/api/v1/auth/password-reset/request`     | Send password reset code    |
| POST   | `/api/v1/auth/password-reset/verify-code` | Verify reset code           |
| POST   | `/api/v1/auth/password-reset/confirm`     | Confirm and change password |

---

## 2. Calendar

| Method | Endpoint                                  | Description        |
| ------ | ----------------------------------------- | ------------------ |
| POST   | `/api/v1/calendar/events`                 | Create event       |
| GET    | `/api/v1/calendar/events`                 | Get list of events |
| GET    | `/api/v1/calendar/events/:id`             | Get event details  |
| PUT    | `/api/v1/calendar/events/:id`             | Update event       |
| PATCH  | `/api/v1/calendar/events/update-hour/:id` | Update event hour  |
| DELETE | `/api/v1/calendar/events/:id`             | Delete event       |
| GET    | `/api/v1/calendar/events/cases/:id`       | Get events by case |

---

## 3. External Clients

| Method | Endpoint                               | Description                 |
| ------ | -------------------------------------- | --------------------------- |
| POST   | `/api/v1/external-clients`             | Create external client      |
| PUT    | `/api/v1/external-clients/:id`         | Update external client      |
| PATCH  | `/api/v1/external-clients/archive/:id` | Archive external client     |
| PATCH  | `/api/v1/external-clients/restore/:id` | Restore external client     |
| GET    | `/api/v1/external-clients`             | List external clients       |
| GET    | `/api/v1/external-clients/:id`         | Get external client details |
| GET    | `/api/v1/:workspace_id/external-clients/:id/custom-fields` | List custom fields for client |
| POST   | `/api/v1/:workspace_id/external-clients/:id/custom-fields` | Create custom field |
| PUT    | `/api/v1/:workspace_id/external-clients/:id/custom-fields/:field_id` | Update custom field |
| DELETE | `/api/v1/:workspace_id/external-clients/:id/custom-fields/:field_id` | Delete custom field |

---

## 4. Lawyers

| Method | Endpoint                         | Description                      |
| ------ | -------------------------------- | -------------------------------- |
| GET    | `/api/v1/lawyers`                | List lawyers                     |
| GET    | `/api/v1/lawyers/:id`            | Get detail one lawyer            |
| PUT    | `/api/v1/lawyers/onboarding`     | Update lawyer onboarding details |
| GET    | `/api/v1/lawyers/clients`        | Get client of lawyer             |
| GET    | `/api/v1/lawyers/verify-license` | Verify license                   |

---

## 5. Notifications

| Method | Endpoint                    | Description         |
| ------ | --------------------------- | ------------------- |
| GET    | `/api/v1/notifications`     | List notifications  |
| POST   | `/api/v1/notifications`     | Create notification |
| DELETE | `/api/v1/notifications/:id` | Delete notification |

---

## 6. Users

| Method | Endpoint                 | Description           |
| ------ | ------------------------ | --------------------- |
| GET    | `/api/v1/users`          | Get current user info |
| PUT    | `/api/v1/users`          | Update current user   |
| PUT    | `/api/v1/users/role/:id` | Update user role      |

---

## 7. Kanban

### Tasks

| Method | Endpoint                        | Description        |
| ------ | ------------------------------- | ------------------ |
| POST   | `/api/v1/kanban/tasks`          | Create task        |
| GET    | `/api/v1/kanban/tasks/:id`      | Get detail task    |
| PATCH  | `/api/v1/kanban/tasks/:id`      | Update task        |
| PATCH  | `/api/v1/kanban/tasks/:id/move` | Move position task |
| DELETE | `/api/v1/kanban/tasks/:id`      | Delete task        |

### Columns

| Method | Endpoint                     | Description       |
| ------ | ---------------------------- | ----------------- |
| POST   | `/api/v1/kanban/columns`     | Create one column |
| GET    | `/api/v1/kanban/columns`     | Get columns       |
| PATCH  | `/api/v1/kanban/columns/:id` | Update column     |
| DELETE | `/api/v1/kanban/columns/:id` | Delete column     |

## 7. Finances

### Expenses

| Method | Endpoint                       | Description        |
| ------ | ------------------------------ | ------------------ |
| POST   | `/api/v1/finances/expense`     | Create expense     |
| GET    | `/api/v1/finances/expense/:id` | Get detail expense |
| PUT    | `/api/v1/finances/expense/:id` | Update expense     |
| DELETE | `/api/v1/finances/expense/:id` | Delete expense     |

### Incomes

| Method | Endpoint                      | Description       |
| ------ | ----------------------------- | ----------------- |
| POST   | `/api/v1/finances/income`     | Create one income |
| GET    | `/api/v1/finances/income/:id` | Get incomes       |
| PUT    | `/api/v1/finances/income/:id` | Update income     |
| DELETE | `/api/v1/finances/income/:id` | Delete income     |

### Summary

| Method | Endpoint                   | Description |
| ------ | -------------------------- | ----------- |
| GET    | `/api/v1/finances/summary` | Get summary |
| GET    | `/api/v1/finances/stats`   | Get stats   |

---

## 8. Cases

### Assistant

| Method | Endpoint                      | Description                   |
| ------ | ----------------------------- | ----------------------------- |
| POST   | `/api/v1/cases/assistant/:id` | Send message to AI assistant  |
| GET    | `/api/v1/cases/assistant/:id` | Get assistant message history |

### Attachments

| Method | Endpoint                        | Description                  |
| ------ | ------------------------------- | ---------------------------- |
| POST   | `/api/v1/cases/attachments/:id` | Create attachment for a case |
| GET    | `/api/v1/cases/attachments/:id` | List attachments for a case  |
| DELETE | `/api/v1/cases/attachments/:id` | Delete attachment            |

### Chat

| Method | Endpoint                 | Description                  |
| ------ | ------------------------ | ---------------------------- |
| POST   | `/api/v1/cases/chat/:id` | Send chat message for a case |
| GET    | `/api/v1/cases/chat/:id` | Get chat history for a case  |

### Explorer

| Method | Endpoint                         | Description                  |
| ------ | -------------------------------- | ---------------------------- |
| GET    | `/api/v1/cases/explore`          | List all public cases        |
| GET    | `/api/v1/cases/explore/:id`      | Get details of a public case |
| PATCH  | `/api/v1/cases/explore/take/:id` | Take a public case           |

### History

| Method | Endpoint                    | Description      |
| ------ | --------------------------- | ---------------- |
| GET    | `/api/v1/cases/history/:id` | Get case history |

### Notes

| Method | Endpoint                       | Description         |
| ------ | ------------------------------ | ------------------- |
| GET    | `/api/v1/cases/notes/:id`      | List all notes      |
| GET    | `/api/v1/cases/notes/note/:id` | Get details of note |
| PUT    | `/api/v1/cases/notes/:id`      | Update one note     |
| POST   | `/api/v1/cases/notes/:id`      | Create note         |
| DELETE | `/api/v1/cases/notes/:id`      | Delete note         |

### Manage

| Method | Endpoint                                 | Description          |
| ------ | ---------------------------------------- | -------------------- |
| PATCH  | `/api/v1/cases/manage/archive/:id`       | Archive a case       |
| POST   | `/api/v1/cases/manage`                   | Create a case        |
| DELETE | `/api/v1/cases/manage/:id`               | Delete a case        |
| GET    | `/api/v1/cases/manage/:id`               | Get case details     |
| GET    | `/api/v1/cases/manage`                   | List user cases      |
| GET    | `/api/v1/cases/manage/search-engine`     | Advanced case search |
| PUT    | `/api/v1/cases/manage/:id`               | Update case          |
| PATCH  | `/api/v1/cases/manage/update-status/:id` | Update case status   |
