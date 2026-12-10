# VoidSouls — Deployment Guide

Made by **Aditya Parmar** (`adityaparmar.9995@gmail.com`).

## 🚀 Deploy in 3 Steps (Vercel + Supabase)

### 1. Supabase Cloud Backend
1. Open your Supabase project SQL Editor and apply [supabase/schema.sql](./supabase/schema.sql) (creates `check_ins`, `circles`, `circle_memberships`, `feedback_entries`, `auth_events`, and `journal_entries` with Row-Level Security).
2. Copy your keys from **Supabase → Project Settings → API**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` *(publishable or anon key)*
   - `SUPABASE_SERVICE_ROLE_KEY` *(optional server-only key — auto-confirms new signups so users sign in immediately without waiting for email confirmation)*

### 2. Vercel Deployment
1. Push this repository (`Adityaparmar95/VoidSouls`) to GitHub.
2. Import the repository in [vercel.com](https://vercel.com) (**Framework Preset:** Next.js).
3. Add Environment Variables in **Vercel → Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(optional)*
   - `OWNER_NOTIFY_EMAIL=adityaparmar.9995@gmail.com`
   - `RESEND_API_KEY` *(optional — enables live email alerts to `adityaparmar.9995@gmail.com` on visitor logins and feedback)*
4. Click **Deploy** / **Redeploy**.

---

## 📋 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Service status, active backend (`supabase` or `local-json`), and store stats |
| `GET` / `POST` / `DELETE` | `/api/auth` | Email login/signup, creator inbox events, and sign-out |
| `GET` | `/auth/callback` | Supabase email confirmation & PKCE code exchange handler |
| `GET` / `POST` / `DELETE` | `/api/check-ins` | Private per-user mood check-ins & timeline sync |
| `GET` / `POST` / `DELETE` | `/api/journal` | Private per-user cloud journal entries |
| `GET` / `POST` | `/api/circles` | List or create student interest circles |
| `PUT` | `/api/circles/join` | Join a circle (`{ "circleId": "..." }`) |
| `POST` | `/api/ai-support` | VoidSouls Support AI check-in companion & crisis guardrails |
| `GET` | `/api/care` | Tiered care pathways & crisis helpline resources |
| `GET` / `POST` | `/api/feedback` | Save feedback and optionally email `adityaparmar.9995@gmail.com` |

---

## 🛠️ Local Development

```bash
cp .env.example .env.local
npm install
npm run dev -- -p 3001
# Open http://localhost:3001
```

If `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are omitted locally, VoidSouls automatically falls back to local JSON storage under `/data` (remember to set `SESSION_SECRET` in production if running without Supabase).
