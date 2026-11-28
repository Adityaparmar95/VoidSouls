# MindSpace — Architecture

## High-Level Diagram

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Mobile    │     │  Web        │     │ Web Admin   │
│  (Expo)     │     │  Student    │     │  (Next.js)  │
└──────┬──────┘     │  (Next.js)  │     └──────┬──────┘
       │             └──────┬──────┘            │
       └────────────────────┼───────────────────┘
                            │
                    ┌───────▼───────┐
                    │   API Gateway │
                    │   (NestJS)    │
                    └───────┬───────┘
                            │
       ┌────────────────────┼────────────────────┐
       │                    │                    │
 ┌─────▼─────┐      ┌──────▼──────┐      ┌─────▼─────┐
 │Community  │      │   Journal   │      │   Care    │
 │  Service  │      │  Service    │      │  Service  │
 │ (circles, │      │ (encrypted  │      │ (booking, │
 │  posts)   │      │  journal)   │      │ consent)  │
 └─────┬─────┘      └──────┬──────┘      └─────┬─────┘
       │                   │                   │
 ┌─────▼─────┐      ┌──────▼──────┐      ┌─────▼─────┐
 │PostgreSQL │      │PostgreSQL   │      │PostgreSQL │
 │  (RLS)    │      │ (encrypted) │      │  (RLS)    │
 └───────────┘      └─────────────┘      └───────────┘
```

## Data Isolation

- **Primary DB:** Community data, user accounts, bookings (Row-Level Security)
- **Encrypted Journal DB:** Private check-ins, reflections (envelope encryption via AWS KMS)
- Institutional admins **cannot** read individual student journals

## Real-Time

- WebSockets (Socket.io) + Redis Pub/Sub for live circle discussions
- Presence tracking for online/offline status

## AI & Safety

- **Moderation:** DeBERTa-v3 / Llama-Guard for toxicity, bullying, self-harm detection (<150ms)
- **Reflection:** Gemini/Claude with system guardrails + Microsoft Presidio PII redaction
- **Zero data retention** agreements with AI providers

## Compliance

- DPDP Act (India), GDPR (EU), FERPA/HIPAA readiness
- Region-specific data residency (e.g., ap-south-1 Mumbai for Indian universities)
- k-anonymity (n ≥ 25) for institutional analytics
