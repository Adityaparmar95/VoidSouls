---
title: "[FEATURE|FIX|REFACTOR|DOCS] <short description>"
labels: []
assignees: ""
---

## Summary

Briefly describe what this PR changes and why.

## Related Issue

Closes #<issue_number>

## Type of Change

- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update
- [ ] Refactoring (no functional changes)
- [ ] Security fix

## Areas Affected

- [ ] `apps/mobile` (React Native / Expo)
- [ ] `apps/web-student` (Next.js student portal)
- [ ] `apps/web-counsellor` (Next.js counsellor portal)
- [ ] `apps/web-admin` (Next.js admin portal)
- [ ] `packages/ui` (shared UI components)
- [ ] `packages/types` (shared TypeScript types)
- [ ] `packages/utils` (shared utilities)
- [ ] `packages/sdk` (API client SDK)
- [ ] `services/community-service`
- [ ] `services/journal-service`
- [ ] `services/care-service`
- [ ] `services/moderation-service`
- [ ] `services/analytics-service`
- [ ] `infrastructure` (Docker, K8s, Terraform)

## Privacy & Safety Checklist

MindSpace handles sensitive student mental health data. Please review:

- [ ] No PII is logged or sent to analytics without consent
- [ ] Private journal/check-in data uses the encrypted journal store (not primary DB)
- [ ] New endpoints have appropriate Row-Level Security (RLS) policies
- [ ] Crisis/distress detection paths are covered by tests
- [ ] Accessibility (WCAG 2.1 AA) considered for UI changes

## Testing

- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed on target platform(s)
- [ ] TypeScript type check passes (`pnpm exec tsc --noEmit`)

## Screenshots (if UI changes)

Add screenshots or screen recordings here.

## Additional Notes

Any additional context, edge cases, or concerns for reviewers.
