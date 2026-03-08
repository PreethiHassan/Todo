# Dynamic Website Starter (React + Express + PostgreSQL)

This project is a beginner-friendly full-stack starter to learn how dynamic websites work and how to host them.

## Stack

- Frontend: React (Vite)
- Backend: Node.js + Express
- Database: PostgreSQL

## Project Structure

- `frontend/` - React app
- `backend/` - Express API

## 1) Prerequisites

- Node.js 18+
- PostgreSQL (local install) **or** a hosted PostgreSQL database (Neon/Render/Railway)

## 2) Install dependencies

Run these in separate terminals from the project root:

```powershell
cd frontend
npm install
```

```powershell
cd backend
npm install
```

## 3) Configure environment files

Create these files:

- `backend/.env` (copy from `backend/.env.example`)
- `frontend/.env` (copy from `frontend/.env.example`)

## 4) Set up PostgreSQL (No Docker required)

Choose one:

### Option A: Local PostgreSQL on Windows

1. Install PostgreSQL from the official installer.
2. Keep the PostgreSQL service running.
3. Set `backend/.env`:

```env
DATABASE_URL=postgresql://postgres:<your_password>@localhost:5432/dynamic_website
```

### Option B: Free hosted PostgreSQL (recommended if you don't want local DB)

1. Create a free Postgres instance on Neon (or Render/Railway).
2. Copy the connection string.
3. Set `backend/.env`:

```env
DATABASE_URL=<your_hosted_postgres_connection_string>
```

The backend now auto-creates the target database (if the user has permission) and the `tasks` table on startup.

## 5) Run backend

```powershell
cd backend
npm run dev
```

Backend URL: `http://localhost:5000`

Health check: `http://localhost:5000/api/health`

## 6) Run frontend

```powershell
cd frontend
npm run dev
```

Frontend URL: `http://localhost:5173`

## How this is dynamic

- React loads tasks from the Express API.
- Express reads/writes tasks in PostgreSQL.
- New tasks are stored in DB and appear in UI.

## Simple hosting path (recommended for learning)

### Option A (easy):

- Frontend: Vercel or Netlify
- Backend: Render Web Service / Railway
- Database: Render PostgreSQL / Railway PostgreSQL / Neon

### Deployment checklist

1. Push this repo to GitHub.
2. Create hosted PostgreSQL and copy its connection string.
3. Deploy backend and set env vars:
   - `DATABASE_URL=<hosted postgres url>`
   - `PORT=5000`
   - `CORS_ORIGIN=<your frontend production url>`
4. Deploy frontend and set env var:
   - `VITE_API_URL=<your backend production url>`
5. Redeploy both services and test.

## Useful API endpoints

- `GET /api/health`
- `GET /api/tasks`
- `POST /api/tasks` with JSON body: `{ "title": "My task" }`
- `PATCH /api/tasks/:id` with JSON body: `{ "title": "Updated title" }` or `{ "completed": true }`
- `DELETE /api/tasks/:id`
