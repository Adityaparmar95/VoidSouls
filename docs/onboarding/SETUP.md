# MindSpace — Developer Onboarding

Welcome to the MindSpace engineering team! This guide will help you get the full monorepo running locally in under 15 minutes.

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | >= 20 | [nvm](https://github.com/nvm-sh/nvm) |
| pnpm | >= 9 | `corepack enable` |
| Git | latest | [git-scm.com](https://git-scm.com) |

> **No Docker required.** MindSpace uses managed services (NeonDB, Upstash Redis, Meilisearch Cloud) so you can develop locally without running containers.

---

## 1. Clone & Install

```bash
# Clone the repo
git clone <repo-url> mindspace
cd mindspace

# Install all workspace dependencies
pnpm install
```

---

## 2. Environment Setup

```bash
cp .env.example .env
```

Edit `.env` with your values. The most important settings:

### NeonDB (Primary Database)
1. Create a project at [Neon Console](https://console.neon.tech)
2. Copy the connection string (includes `?sslmode=require`)
3. Paste it into `DATABASE_URL` and `DATABASE_URL_SHADOW`
4. Create a second NeonDB project (or database) for the encrypted journal store
5. Paste its connection string into `ENCRYPTED_DB_URL`

### Redis (Upstash)
1. Create a Redis database at [Upstash Console](https://console.upstash.com)
2. Copy the REST URL (rediss://) into `REDIS_URL`

### Auth0
1. Create a tenant at [Auth0 Dashboard](https://manage.auth0.com)
2. Configure an OIDC application with callback `http://localhost:3000/api/auth/callback`
3. Copy domain, client ID, and client secret into `.env`

### Other Services
| Service | Purpose | Console |
|---------|---------|---------|
| Meilisearch | Search across circles, events, resources | [meilisearch.io](https://cloud.meilisearch.io) |
| Gemini/Claude | AI reflection companion | Google AI Studio / Anthropic |
| AWS KMS | Envelope encryption for journal DB | AWS Console |
| Sentry | Error tracking | [sentry.io](https://sentry.io) |
| PostHog | Institutional analytics | [posthog.com](https://posthog.com) |

---

## 3. Database Setup

NeonDB is serverless — no local database to start. Run:

```bash
# Generate Prisma clients from schema
pnpm db:generate

# Push schema to NeonDB
pnpm db:push
```

This creates all tables in your NeonDB projects. The encrypted journal store uses a separate connection string (`ENCRYPTED_DB_URL`) for cryptographic isolation.

---

## 4. Start Development

```bash
# Start all apps and services in parallel
pnpm dev
```

| App | URL |
|-----|-----|
| Student portal (Next.js) | http://localhost:3000 |
| Counsellor portal (Next.js) | http://localhost:3001 |
| Admin portal (Next.js) | http://localhost:3002 |
| Community service (NestJS) | http://localhost:4001 |
| Mobile (Expo) | Scan QR from terminal |

---

## 5. Project Structure

```
apps/          # Deployable applications
packages/      # Shared libraries (UI, types, utils, SDK, config)
services/      # Backend microservices (NestJS)
infrastructure/# Terraform (NeonDB, EKS, IAM) — no Docker
docs/          # Architecture, API, product, onboarding
```

See [STRUCTURE.md](../STRUCTURE.md) for the full directory map.

---

## 6. Testing

```bash
# Run all tests
pnpm test

# Run tests with coverage
pnpm test:coverage

# Lint everything
pnpm lint

# Type check everything
pnpm exec tsc --noEmit -p tsconfig.base.json
```

---

## 7. Key Design Principles

1. **Privacy first:** Private journal/check-in data never touches the primary database. It lives in a separate encrypted NeonDB instance.
2. **Anti-vanity:** No follower counts, no like leaderboards, no algorithmic outrage. Reactions are supportive only ("I relate", "Sending strength", "Helpful").
3. **No streaks:** Missing days never resets progress or triggers guilt notifications.
4. **Type safety:** Shared `packages/types` ensures frontend and backend use identical contracts.
5. **Serverless by default:** NeonDB + Upstash Redis means no local infrastructure to manage.
6. **Crisis ready:** Geo-aware escalation engine surfaces localized 24/7 crisis resources with <5 min SLA.

---

## 8. Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make changes, run `pnpm lint` + `pnpm test`
3. Open a pull request against `main`
4. Follow the PR template (includes privacy & safety checklist)

---

## 9. Need Help?

- **Architecture questions:** @tech-lead
- **Privacy/Security:** security@mindspace.example
- **Product questions:** product@mindspace.example
- **Slack:** #mindspace-engineering
