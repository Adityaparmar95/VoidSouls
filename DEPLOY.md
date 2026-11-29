# MindSpace — Deployment Guide

## 🚀 Deploy in 3 Steps

### Option 1: Vercel (Recommended — Fastest)

1. Push this project to GitHub
2. Go to [vercel.com](https://vercel.com) → "Add New Project" → import your repo
3. Framework preset: **Next.js** (auto-detected)
4. Click **Deploy**
5. Your API is live at `https://<your-project>.vercel.app`

### Option 2: Docker (Any Cloud)

```bash
docker build -t mindspace-api .
docker run -p 3000:3000 mindspace-api
```

### Option 3: Railway / Render / Fly.io

Connect your GitHub repo, set:
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Port: `3000`

## 📋 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Service status + store stats |
| `GET` | `/api/check-ins?userId=...` | List a user's mood check-ins |
| `POST` | `/api/check-ins` | Save a mood check-in |
| `GET` | `/api/circles` | List all interest circles |
| `POST` | `/api/circles` | Create a new circle |
| `PUT` | `/api/circles/join` | Join a circle (`{ "circleId": "..." }`) |
| `GET` | `/api/care` | Care tiers + crisis resources |

## ⚠️ Important: Data Persistence

The backend uses a **file-based JSON store** under `/data`. On Vercel/serverless platforms, the filesystem is ephemeral (data resets on redeploy).

For production with persistent data, swap `src/lib/store.ts` for a **PostgreSQL/Prisma** implementation — the API routes stay exactly the same.

## 🛠️ Local Development

```bash
cp .env.example .env
npm install
npm run dev
# Open http://localhost:3000
```

## 🧪 Test the API

```bash
# Health
curl https://<your-url>/api/health

# Create a check-in
curl -X POST https://<your-url>/api/check-ins \
  -H "Content-Type: application/json" \
  -d '{"userId":"student_1","mood":"grounded","tags":["sleep"],"note":"Feeling good"}'

# List check-ins
curl "https://<your-url>/api/check-ins?userId=student_1"
```
