# MindSpace API Reference

## Base URL
- Development: `http://localhost:4000`
- Staging: `https://api.staging.mindspace.example`
- Production: `https://api.mindspace.example`

## Services

| Service | Port | Responsibility |
|---------|------|----------------|
| Community Service | 4001 | Circles, posts, reactions, events |
| Journal Service | 4002 | Private check-ins, reflections (encrypted) |
| Care Service | 4003 | Counsellor booking, consent handoff, crisis |
| Moderation Service | 4004 | AI pre-screen, moderator queues |
| Analytics Service | 4005 | Institutional dashboards |

## Authentication

All API requests require a Bearer JWT token from Auth0/Keycloak.

```
Authorization: Bearer <jwt-token>
```

## Rate Limiting

- Authenticated: 100 req/min per user
- Anonymous: 10 req/min per IP

## Error Format

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid mood descriptor",
    "details": [...]
  }
}
```

## Privacy Guarantees

- Private journal/check-in endpoints use Row-Level Security (RLS)
- Institutional admins cannot read individual student journals
- All PII is redacted before AI processing (Microsoft Presidio)
- Students can export or purge all data in one click
