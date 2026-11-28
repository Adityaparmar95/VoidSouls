# MindSpace

> Student-first emotional well-being & community ecosystem — monorepo

[PROJECT_PLAN.md](./PROJECT_PLAN.md) | [STRUCTURE.md](./STRUCTURE.md)

---

## Overview

MindSpace is a student-first emotional well-being and community ecosystem designed for everyday life rather than isolated moments of crisis. It combines:

- **Private self-reflection** (mood check-ins, guided journaling, growth timeline)
- **Low-pressure community belonging** (interest circles, anti-vanity reactions)
- **Campus experiences** (buddy discovery, events, collaborative challenges)
- **Care pathways** (counsellor booking, consent-based handoff, crisis escalation)

Built with a **Turborepo monorepo** using pnpm workspaces.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native (Expo) + TypeScript + Reanimated |
| Web Portals | Next.js + Tailwind CSS + Shadcn UI |
| Backend | NestJS (Node.js) microservices |
| Real-Time | Socket.io + Redis Pub/Sub |
| Database | PostgreSQL (primary + encrypted journal store) |
| Auth | Auth0 / Keycloak (SAML 2.0, OIDC, .edu verification) |
| Search | Meilisearch |
| AI | Gemini/Claude (reflection), DeBERTa/Llama-Guard (moderation), Presidio (PII) |
| Cloud | AWS EKS / ECS Fargate |

---

## Repository Structure

```
apps/          # Deployable applications (mobile, web portals)
packages/      # Shared libraries (UI, config, types, utils, SDK)
services/      # Backend microservices
infrastructure/# Docker, Kubernetes, Terraform
docs/          # Architecture, API, product, onboarding docs
```

See [STRUCTURE.md](./STRUCTURE.md) for the full directory map.

---

## Getting Started

### Prerequisites

- Node.js >= 20
- pnpm >= 9

### 1. Install dependencies

```bash
pnpm install
```

### 2. Set up environment

```bash
cp .env.example .env
# Edit .env with your local values
```

### 3. Configure NeonDB (serverless PostgreSQL)

1. Create a project at [Neon Console](https://console.neon.tech)
2. Copy the connection string and paste it into `.env` as `DATABASE_URL`
3. Create a second database for the encrypted journal store, paste as `ENCRYPTED_DB_URL`
4. Optionally set up Upstash Redis at [Upstash Console](https://console.upstash.com) and paste as `REDIS_URL`

### 4. Run database migrations

```bash
pnpm db:generate
pnpm db:push
```

### 5. Start development servers

```bash
pnpm dev
```

This starts all apps and services in parallel via Turborepo.

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Start all apps & services in dev mode |
| `pnpm build` | Build all packages and apps |
| `pnpm lint` | Lint all workspaces |
| `pnpm test` | Run tests across all workspaces |
| `pnpm format` | Format code with Prettier |
| `pnpm clean` | Clean node_modules and build artifacts |

---

## Phased Roadmap

| Phase | Focus | Timeline |
|-------|-------|----------|
| **Phase 1** | Campus Pilot — SSO, circles, check-ins, crisis directory | Months 1–3 |
| **Phase 2** | Care & Campus Integration — booking, consent, events, buddy | Months 4–6 |
| **Phase 3** | Scale & Institutional SaaS — analytics, moderation suite | Months 7–12 |

See [PROJECT_PLAN.md](./PROJECT_PLAN.md) for full details.

---

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make changes and run `pnpm lint` + `pnpm test`
3. Open a pull request against `main`
4. Follow the PR template in `.github/PULL_REQUEST_TEMPLATE.md`

---

## License

MIT License — see LICENSE file (to be added).
