# VoidSouls — Vercel + Supabase Deployment Checklist

Made by **Aditya Parmar** (`adityaparmar.9995@gmail.com`).

## 🚀 Vercel + Database Deployment Checklist

1. **Apply Database Schema (`supabase/schema.sql`):**
   - Run [supabase/schema.sql](./supabase/schema.sql) in **Supabase → SQL Editor**.
   - Creates `check_ins` (with `energy` & `stress`), `journal_entries` (with encrypted `ai_reflection`), `circle_posts`, `circle_post_reactions`, `circles`, `circle_memberships`, `feedback_entries`, and `auth_events` with Row-Level Security.
2. **Disable Email Confirmation or Set Service Key (Cross-Device Alias Auth):**
   - In **Supabase → Authentication → Providers → Email**, turn **OFF** **Confirm email** so anonymous alias accounts (`quietfox`) and emails sign up immediately on any phone or laptop.
3. **Set Required Environment Variables in Vercel (`Settings → Environment Variables`):**
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ENCRYPTION_KEY` *(32-byte base64 key for AES-256-GCM encryption at rest of journals & check-in notes)*
   - `OWNER_NOTIFY_EMAIL=adityaparmar.9995@gmail.com`
   - *(Optional)* `GEMINI_API_KEY` *(for LLM-powered journal reflections; deterministic pattern analyzer runs automatically if unset)*
   - *(Optional)* `RESEND_API_KEY` *(enables email alerts to `adityaparmar.9995@gmail.com`)*
4. **Deploy / Redeploy Production:**
   - Push to `main` on GitHub (`Adityaparmar95/VoidSouls`) or click **Redeploy** in Vercel.

---

## 📋 Full-Stack API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Service status, active backend (`supabase` or `local-json`), and store stats |
| `POST` | `/api/auth/signup` | Cross-device Alias or Email signup + HTTP-only session cookie |
| `POST` | `/api/auth/login` | Cross-device Alias or Email sign-in + HTTP-only session cookie |
| `POST` / `DELETE` | `/api/auth/logout` | Clear session cookies cleanly |
| `GET` | `/api/auth/me` | Return current session user & creator inbox events |
| `GET` / `POST` / `DELETE` | `/api/check-ins` | Encrypted mood, energy (`1–5`), & stress (`1–5`) check-ins |
| `GET` / `POST` / `DELETE` | `/api/journal` | AES-256-GCM encrypted private cloud journal entries |
| `POST` | `/api/journal/reflect` | AI pattern, trigger & cognitive-distortion analyzer (`Reflect with AI`) |
| `GET` / `POST` | `/api/circles/posts` | Live anonymous student support board with toxicity & crisis moderation |
| `PUT` | `/api/circles/posts/react` | Toggle empathetic reactions (`I hear you`, `Sending strength`, `Relatable`) |
| `GET` / `POST` / `PUT` | `/api/circles`, `/api/circles/join` | List, create, & join interest circles |
| `POST` | `/api/ai-support` | Guided Support AI check-in companion & crisis guardrails |
| `GET` | `/api/care` | Verified India & Pune crisis helplines + stepped care pathways |
| `GET` / `POST` | `/api/feedback` | Save feedback in Postgres + creator notification |
