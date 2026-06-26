# Secure Case Management

A secure case-management system — create, track, and manage cases with file
attachments, built with a TypeScript React front-end and a Node.js back-end. Part
of a security engineering project, with attention to safe file handling, auth,
and audit logging.

## Features

- Case management: create new cases, list, update, track status
- Secure file uploads with server-side validation
- Authentication & access control
- Request/audit logging

## Tech Stack

- **Frontend:** React + TypeScript + Vite
- **Backend:** Node.js + Express
- File upload handling + logging

## Project Layout

```
frontend/   React + TS UI (case dashboard)
backend/    Express API — auth, cases, uploads, logs
```

## Getting Started

```bash
# backend
cd backend && npm install
cp .env.example .env
npm run dev

# frontend
cd frontend && npm install && npm run dev
```

## Configuration

Secrets load from git-ignored `.env` files. Uploaded files and logs are excluded
from version control.
