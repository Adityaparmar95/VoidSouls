# MindSpace

MindSpace is a student wellbeing prototype for gentle check-ins, interest circles, personal growth, and support resources. The product brief describes a longer-term platform; this repository currently contains a single Next.js web app and a small JSON-backed API.

## What works in this prototype

- Mood check-ins with optional context tags and notes
- Browsing, creating, and joining interest circles
- A growth timeline screen
- Care tiers and a static India-focused support directory
- API routes for check-ins, circles, care information, and health status

## What is not implemented yet

There is no sign-in, identity verification, authorization, encryption, moderation, counsellor booking, or real-time service. The demo uses a plain JSON file under `data/`; this is suitable only for local demos with fictional information. Do not deploy it with real student data. Serverless hosts such as Vercel do not provide durable writes to this file store.

The PRD and project plan describe proposed product requirements and future architecture. They do not indicate that those systems already exist in this prototype.

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The API is served by the same Next.js app, so no separate backend service or database is required for a local demo.

Optional environment settings are listed in `.env.example`. With no `NEXT_PUBLIC_API_BASE`, the browser uses the same-origin `/api` routes.

## Routes

| Page or endpoint | Purpose |
| --- | --- |
| `/` | MindSpace introduction |
| `/check-in` | Record a mood check-in |
| `/circles` | Browse, join, and create circles |
| `/growth` | View the growth timeline prototype |
| `/care` | Browse support tiers and crisis contacts |
| `GET /api/health` | API and local-store status |
| `GET, POST /api/check-ins` | List and create check-ins |
| `GET, POST /api/circles` | List and create circles |
| `PUT /api/circles/join` | Join a circle |
| `GET /api/care` | Support tiers and crisis contacts |

## Before a real student pilot

Replace the JSON store with a durable database, add authenticated users and per-user authorization, encrypt private data, add retention/export/delete controls, and review the crisis directory and escalation process with qualified local partners. See the PRD for the proposed product direction and `DEPLOY.md` for the prototype deployment caveats.
