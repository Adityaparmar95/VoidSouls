# MindSpace — Directory Structure

Professional monorepo layout following Turborepo + pnpm workspaces conventions.

```
mindspace/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml              # Lint, type-check, test, build
│   │   ├── cd.yml              # Deploy to staging/production
│   │   └── security-scan.yml   # Snyk / dependency audit
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   ├── feature_request.md
│   │   └── security_report.md
│   └── PULL_REQUEST_TEMPLATE.md
│
├── apps/
│   ├── mobile/                 # React Native (Expo) — iOS & Android
│   │   ├── src/
│   │   │   ├── components/     # Shared mobile components
│   │   │   ├── screens/        # Route screens (check-in, circles, timeline, etc.)
│   │   │   ├── navigation/     # React Navigation config
│   │   │   ├── store/          # Zustand / Redux state
│   │   │   ├── hooks/          # Custom hooks
│   │   │   ├── services/       # API client, local DB (WatermelonDB)
│   │   │   ├── utils/          # Formatters, validators
│   │   │   ├── constants/      # Theme colors, spacing
│   │   │   └── assets/         # Images, fonts, animations
│   │   ├── android/
│   │   ├── ios/
│   │   ├── App.tsx
│   │   ├── app.json            # Expo config
│   │   ├── babel.config.js
│   │   ├── metro.config.js
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── web-mind-space/           # Next.js — Mind Space portal
│   │   ├── src/
│   │   │   ├── app/            # App Router (pages, layouts)
│   │   │   ├── components/     # Page-specific components
│   │   │   ├── lib/            # Utilities, API clients
│   │   │   ├── hooks/          # Custom hooks
│   │   │   └── styles/         # Global CSS
│   │   ├── public/
│   │   ├── package.json
│   │   ├── next.config.js
│   │   ├── tailwind.config.ts
│   │   └── tsconfig.json
│   │
│   ├── web-counsellor/         # Next.js — Counsellor portal
│   │   └── (same layout as web-mind-space)
│   │
│   └── web-admin/              # Next.js — Campus admin portal
│       └── (same layout as web-mind-space)
│
├── packages/
│   ├── ui/                     # Shared shadcn/ui component library
│   │   ├── src/
│   │   │   ├── components/     # Button, Card, Dialog, etc.
│   │   │   └── lib/            # cn() utility, theme config
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── config/                 # Shared ESLint, Prettier, Tailwind, TS configs
│   │   ├── eslint-config/
│   │   ├── prettier-config/
│   │   ├── tailwind-config/
│   │   └── ts-config/
│   │
│   ├── types/                  # Shared TypeScript types & schemas (Zod)
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── user.ts
│   │   │   ├── circle.ts
│   │   │   ├── journal.ts
│   │   │   ├── booking.ts
│   │   │   └── analytics.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── utils/                  # Shared pure utilities (date, crypto, validation)
│   │   ├── src/
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── sdk/                    # Auto-generated API client (OpenAPI / tRPC)
│       ├── src/
│       │   └── client.ts
│       ├── package.json
│       └── tsconfig.json
│
├── services/
│   ├── community-service/      # NestJS — circles, posts, reactions, events
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── circles/
│   │   │   │   ├── posts/
│   │   │   │   ├── reactions/
│   │   │   │   └── events/
│   │   │   ├── common/           # Guards, interceptors, pipes, exceptions
│   │   │   ├── config/         # Environment validation
│   │   │   └── main.ts
│   │   ├── test/
│   │   ├── package.json
│   │   ├── nest-cli.json
│   │   └── tsconfig.json
│   │
│   ├── journal-service/        # NestJS — private check-ins & reflections (encrypted)
│   │   └── (same layout as community-service)
│   │
│   ├── care-service/           # NestJS — counsellor booking, consent handoff, crisis
│   │   └── (same layout as community-service)
│   │
│   ├── moderation-service/     # NestJS — AI pre-screen, moderator queues
│   │   └── (same layout as community-service)
│   │
│   └── analytics-service/      # NestJS — institutional dashboards (ClickHouse/PostHog)
│       └── (same layout as community-service)
│
├── infrastructure/
│   ├── kubernetes/
│   │   ├── base/
│   │   │   ├── namespace.yaml
│   │   │   ├── configmap.yaml
│   │   │   └── secrets.yaml
│   │   ├── community-service/
│   │   ├── journal-service/
│   │   ├── care-service/
│   │   ├── moderation-service/
│   │   └── analytics-service/
│   ├── terraform/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── environments/
│   │       ├── dev/
│   │       ├── staging/
│   │       └── prod/
│
├── docs/
│   ├── architecture/           # System design, data flow, service boundaries
│   ├── api/                    # OpenAPI specs, endpoint documentation
│   ├── product/                # PRD, user stories, personas
│   └── onboarding/             # Dev setup guide, contribution guide
│
├── .env.example                # Environment variable template (NeonDB connection strings)
├── .gitignore
├── .nvmrc                      # Node version
├── package.json                # Root workspace manifest
├── pnpm-workspace.yaml         # pnpm workspace config
├── turbo.json                  # Turborepo pipeline configuration
├── tsconfig.base.json          # Base TypeScript configuration
└── README.md                   # Project overview & getting started
```

### Key Design Principles

1. **Separation of concerns:** Frontend apps, shared packages, and backend services live in distinct top-level directories.
2. **Data isolation:** Private journal data lives in its own service + DB instance; never mixed with community data.
3. **Type safety:** Shared `packages/types` ensures frontend and backend speak the same contracts.
4. **Serverless by default:** NeonDB + Upstash Redis — no local infrastructure to manage.
5. **CI/CD first:** Every change flows through lint → type-check → test → build gates.
