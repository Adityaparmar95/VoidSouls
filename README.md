# VoidSouls

VoidSouls is a student wellbeing web prototype with email/password sign-in, daily mood check-ins, supportive reflection prompts, interest circles, a guided support chat demo, and interactive care pathway previews. The interface uses Next.js, React, TypeScript, Tailwind CSS, and Framer Motion. Its API runs in the same Next.js app.

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), create an account with a fictional email, or sign in with the account you created previously. Passwords are hashed with scrypt. The account store and wellbeing entries are plain local JSON files under `data/` and are not encrypted.

## Prototype features

- Sign-up and sign-in with email and password, signed HTTP-only session cookies, and sign-out
- Mood and context check-ins with supportive follow-up phrases; saved entries appear in the account timeline
- Example check-in scenarios and sample timeline entries
- Interest circles and live demo states
- Rule-based support chat that can suggest and apply a check-in draft; it is not an external AI service or clinical care
- Interactive breathing, grounding, peer-match, and appointment previews; these previews do not contact real services
- Support contact directory and crisis links
- Optional owner email alerts on sign-up and sign-in

## Email notifications

The app records sign-in activity in `data/auth-events.json`. Sending an email to the project owner requires a Resend API key and a sender address accepted by your Resend account. Copy `.env.example` to `.env.local`, set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `OWNER_NOTIFY_EMAIL`, then restart the app. The destination defaults to `adityaparmar.9995@gmail.com`. Without a working mail configuration, the sign-in still succeeds and the login page says that email delivery is not configured.

Sign-in activity includes the account name, email address, and time. Check-ins and chat messages are not included in these notifications.

## Important limits

This is a demo, not a production-ready mental health service. Email addresses are not verified, password recovery and rate limiting are not implemented, check-ins and accounts use unencrypted JSON files, and the support chat is a local rules-based demo. Care bookings and peer connections are simulations only. Do not use real or sensitive wellbeing information or deploy this prototype for a student pilot without replacing the file store, adding email verification and account recovery, securing production secrets, and reviewing the support and crisis flows with qualified local partners.

## Main routes

| Route | Purpose |
| --- | --- |
| `/login` | Create an account or sign in |
| `/` | Wellbeing dashboard and check-in workspace |
| `/check-in` | Daily mood check-in |
| `/circles` | Interest circles |
| `/growth` | Check-in timeline |
| `/care` | Support pathway demonstrations and contacts |
| `/feedback` | Send prototype feedback |

The PRD describes the product direction and future architecture. It should not be read as a claim that production infrastructure or clinical services are implemented.
