# MindSpace — Project Plan & Delivery Roadmap

> **Product:** MindSpace — Student-first emotional well-being & community ecosystem  
> **Status:** Planning & Setup  
> **Prepared for:** Engineering, Product, Design teams  
> **Version:** 1.0  
> **Date:** November 2026

---

## 1. Executive Summary

MindSpace addresses the high churn of traditional wellness apps by embedding private self-reflection, low-pressure peer belonging, campus experiences, and professional care pathways into a single trusted platform for college students.

**Business model:** Freemium B2C (free for verified students) + B2B Institutional SaaS (annual campus subscriptions).

**Core differentiators:** No vanity metrics, no algorithmic outrage, zero-knowledge encrypted private journals, geo-aware crisis escalation, and warm consent-based handoffs to campus counsellors.

---

## 2. Target Personas

| Persona | Platform | Key Needs |
|---------|----------|-----------|
| College Student | Mobile (iOS/Android) & Web | Peer belonging, private reflection, stigma-free help-seeking |
| Student Club / Peer Lead | Mobile & Web (Organizer) | Safe community circles, event hosting, moderation tools |
| Campus Wellness Team / Admin | Web Admin Portal | Sentiment visibility, resource allocation, crisis triage |
| Qualified Counsellor | Web Counsellor Portal | Booking management, pre-session consent context, escalations |

---

## 3. Feature Modules (from PRD)

| Module | Description | Phase |
|--------|-------------|-------|
| **A — Community & Belonging** | Interest circles, pseudonymous profiles, anti-vanity reactions, structured prompts | Phase 1 |
| **B — Private Self-Understanding** | Mood/energy check-ins, LLM reflection companion, growth timeline, weekly digest | Phase 1 |
| **C — Campus Experiences** | Buddy discovery, collaborative challenges, event hub with RSVP | Phase 2 |
| **D — Care Pathways & Crisis** | Tiered support navigator, counsellor booking + consent handoff, geo-aware crisis escalation | Phase 2 |
| **E — Safety, Moderation & Governance** | AI pre-screen moderation, student moderator queue, clinical escalation, privacy center | Phase 1–3 |

### Institutional SaaS Capabilities
- Campus space customization + SSO (SAML 2.0 / OAuth)
- Anonymized macro-trends dashboard (k-anonymity, differential privacy)
- Counsellor coordination suite (calendar sync, reminders, triage)

---

## 4. Technical Architecture

### Frontend
| Layer | Technology |
|-------|------------|
| Mobile (iOS/Android) | React Native (Expo) + TypeScript + Reanimated |
| Web Portals (Student / Counsellor / Admin) | Next.js (React) + Tailwind CSS + Shadcn UI |
| State & Caching | TanStack Query + WatermelonDB / SQLite (offline-first) |

### Backend (Microservices)
| Service | Responsibility |
|---------|---------------|
| Community Service | Circles, posts, reactions, events |
| Journal Service | Private check-ins, reflections (encrypted store) |
| Care Service | Counsellor booking, consent handoff, crisis escalation |
| Moderation Service | AI content screening, moderator queues, escalations |
| Analytics Service | Institutional dashboards, anonymized aggregations |

### Infrastructure
| Component | Technology |
|-----------|-----------|
| API Gateway & Services | NestJS (Node.js) or Go |
| Real-Time | WebSockets (Socket.io) + Redis Pub/Sub |
| Auth & SSO | Auth0 / Keycloak (SAML 2.0, OIDC, .edu verification) |
| Primary DB | PostgreSQL + Row-Level Security |
| Encrypted Journal DB | Separate PostgreSQL + AWS KMS / HashiCorp Vault |
| Search | Meilisearch / OpenSearch |
| AI Moderation | DeBERTa-v3 / Llama-Guard (AWS SageMaker / vLLM) |
| AI Reflection | Gemini / Claude API + Microsoft Presidio (PII redaction) |
| Analytics | ClickHouse + Self-Hosted PostHog |
| Cloud | AWS EKS / ECS Fargate (region-specific for data residency) |
| Observability | OpenTelemetry, Datadog, Sentry |

---

## 5. Phased Rollout Roadmap

### Phase 1 — Campus Pilot (Months 1–3)
**Goal:** Launch with 1–2 partner universities; validate core value.

| Deliverable | Description | Owner | Target |
|-------------|-------------|-------|--------|
| SSO Onboarding | `.edu` / institutional SSO signup + verification | Backend | M1 |
| Interest Circles | 10 curated student-led circles with pseudonymous profiles | Frontend + Backend | M1–M2 |
| Private Check-Ins | 10-second mood/energy check-in with context tags | Mobile | M1 |
| Growth Timeline | Private visual timeline (no streaks, no peer comparison) | Mobile + Web | M2 |
| Crisis Directory | Geo-localized crisis resources (Tele-MANAS, Vandrevala, iCall, etc.) | Backend + Mobile | M2 |
| Weekly Digest | Private Sunday summary of emotional patterns | Backend + Mobile | M3 |
| AI Pre-Screen Moderation | Toxicity / self-harm detection before posting | Moderation Service | M3 |

**Exit Criteria:** 55%+ organic return rate, 40%+ 90-day retention during active semester.

---

### Phase 2 — Care & Campus Integration (Months 4–6)
**Goal:** Close the loop from reflection to real-world care and campus connection.

| Deliverable | Description | Owner | Target |
|-------------|-------------|-------|--------|
| Counsellor Booking Portal | Counsellor bios, specialties, real-time availability | Web Counsellor + Care Service | M4 |
| One-Tap Consent Handoff | Share last 14 days of mood tags with counsellor | Journal + Care Service | M4 |
| Campus Event Hub | Unified calendar for wellness workshops & club meetups | Community Service + Web | M5 |
| Collaborative Challenges | Non-competitive collective goals | Community Service | M5 |
| Buddy Discovery | Micro-matching by shared interests + icebreakers | Community Service | M6 |
| LLM Reflection Companion | Guided journaling with safety-bounded guardrails | Journal Service | M6 |

**Exit Criteria:** 2x increase in first-time counselling bookings, <12% no-show rate.

---

### Phase 3 — Scale & Institutional SaaS (Months 7–12)
**Goal:** Multi-campus expansion + B2B revenue.

| Deliverable | Description | Owner | Target |
|-------------|-------------|-------|--------|
| Institutional Analytics Dashboard | Anonymized macro-trends (k-anonymity, n ≥ 25) | Analytics Service + Web Admin | M7–M8 |
| AI-Assisted Moderation Suite | Streamlined triage queue for student peer leads | Moderation Service | M8 |
| Campus Space Customization | Branded university hub + custom emergency protocols | Web Admin | M9 |
| Counsellor Coordination Suite | Calendar sync, SMS/email reminders, triage tagging | Care Service | M9–M10 |
| Multi-Campus Onboarding | Self-serve institutional onboarding flow | Backend | M11–M12 |

**Exit Criteria:** 3+ partner universities, institutional SaaS revenue live.

---

## 6. Success Metrics (KPIs)

| Impact Pillar | Metric | Target |
|---------------|--------|--------|
| Repeat Voluntary Participation | Non-Notification Return Rate | > 55% |
| | 30-Day / 90-Day Cohort Retention | > 40% (90-day, active semester) |
| Supportive Connections | Weekly active circle participation | > 35% |
| | RSVP-to-attendance conversion | > 50% |
| Help-Seeking & Early Care | First-time counselling bookings | 2x vs static portals |
| | Pre-session consent share rate | High adoption |
| | Appointment no-show rate | < 12% |
| Platform Safety & Trust | Automated pre-screen accuracy | > 96% |
| | Crisis escalation response time | < 5 minutes |

---

## 7. Team & Roles (Suggested)

| Role | Responsibility |
|------|---------------|
| Product Owner | PRD ownership, roadmap prioritization, stakeholder alignment |
| Tech Lead | Architecture decisions, code review, cross-service coordination |
| Mobile Lead | React Native / Expo architecture, offline-first patterns |
| Web Lead | Next.js portals, Shadcn UI, accessibility (WCAG 2.1 AA) |
| Backend Leads (per service) | Microservice ownership, DB design, API contracts |
| DevOps / SRE | AWS infrastructure, CI/CD, monitoring, incident response |
| QA / Test Automation | Unit, integration, E2E testing; privacy & security testing |
| UX/UI Designer | Calming micro-interactions, privacy-first UI, dark mode |

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Student data privacy liability | High | Zero-knowledge encryption, separate journal DB, RLS, one-click data purge |
| Crisis escalation failure | Critical | Geo-aware escalation engine, <5 min SLA, 24/7 on-call, localized resources |
| Low student adoption | Medium | No vanity metrics, low-friction onboarding, organic return focus |
| Institutional sales cycle | Long | Phase 1 pilot with 1–2 universities, reference customers |
| AI moderation false positives | Medium | Human-in-the-loop moderator queue, trauma-informed templates |

---

## 9. Folder Structure Overview

The project uses a **Turborepo monorepo** structure:

```
mindspace/
├── apps/             # Deployable applications (mobile, web portals)
├── packages/         # Shared libraries (UI, config, types, utils, SDK)
├── services/         # Backend microservices (community, journal, care, moderation, analytics)
├── infrastructure/   # Docker, Kubernetes, Terraform, CI/CD
├── docs/             # Architecture, API, product, onboarding docs
├── .github/          # GitHub Actions, issue/PR templates
├── package.json      # Root workspace manifest
├── turbo.json        # Turborepo pipeline config
├── tsconfig.base.json # Base TypeScript config
└── .env.example       # NeonDB + Upstash Redis connection strings
```

See `STRUCTURE.md` for the detailed directory map.

---

## 10. Immediate Next Steps (Week 1)

1. [ ] Initialize monorepo (Turborepo + pnpm workspaces)
2. [ ] Set up shared packages (UI, config, types, SDK)
3. [ ] Scaffold mobile app (Expo + TypeScript)
4. [ ] Scaffold web portals (Next.js + Shadcn UI)
5. [ ] Scaffold backend services (NestJS stubs)
6. [ ] Configure NeonDB + Upstash Redis connection strings
7. [ ] Set up CI/CD pipeline (lint, type-check, test, build)
8. [ ] Create `.env.example` and onboarding docs

---
