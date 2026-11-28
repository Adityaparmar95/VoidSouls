# Product Requirements Document (PRD): MindSpace

## 1. Executive Summary & Vision
**MindSpace** is a student-first emotional well-being and community ecosystem designed for everyday life rather than isolated moments of crisis. Traditional wellness apps suffer from high churn because they treat mental health as a solitary clinical task (isolated mood logs, push notifications, or guilt-inducing streaks). MindSpace shifts the paradigm by embedding private self-reflection, low-friction peer belonging, campus experiences, and seamless professional care into a single trusted platform.

* **Core Value Proposition:** Ongoing emotional resilience built through low-pressure community belonging, private pattern discovery, and warm handoffs to campus support—free of vanity metrics, public emotional comparisons, or addictive engagement loops.
* **Business & Sustainability Model:** Freemium B2C + B2B Institutional SaaS. Free for all verified college students; monetized via annual campus subscriptions for universities (private campus spaces, AI-assisted moderation dashboards, counsellor scheduling/triage, and anonymized institutional well-being analytics).

---

## 2. Target User Personas

| Persona | Primary Goals | Key Pain Points | Platform Access |
| :--- | :--- | :--- | :--- |
| **College Student** | Find relatable peers, make sense of everyday stress/transitions, and access help without stigma. | Loneliness, fear of oversharing, streak fatigue, and confusing campus counselling portals. | Mobile App (iOS/Android) & Web |
| **Student Club / Peer Lead** | Host engaging, safe community circles, run campus challenges, and build club culture. | Fragmented tools (WhatsApp/Discord), burnout from unmoderated threads, and low event discovery. | Mobile & Web (Organizer Role) |
| **Campus Wellness Team / Admin** | Proactively understand campus sentiment, reduce crisis bottlenecks, and manage events. | Reactive crisis management, zero visibility into early student struggles, and data privacy liability. | Web Admin Portal |
| **Qualified Counsellor** | Manage student bookings, review consented context before sessions, and handle escalations safely. | High no-show rates, lack of pre-session context, and administrative overload. | Web Counsellor Portal |

---

## 3. Core Product Features & Functional Specifications

### Module A: Low-Pressure Community & Belonging (Interest Circles)
* **Topic-Based & Life-Transition Circles:** Curated and student-led spaces focused on everyday realities (*First-Year Adjustment*, *Imposter Syndrome in STEM*, *Creative Outlets*, *Financial Budgeting*, *Homesickness*, *Career Uncertainty*).
* **Pseudonymous & Identity-Flexible Profiles:** Students verify via `.edu` / institutional SSO at signup to ensure a trusted student-only boundary, but can participate in sensitive circles using a customizable alias and avatar.
* **Anti-Vanity Engagement Design:** No public follower counts, no post "like" leaderboards, and no algorithmic outrage amplification. Interactions use supportive, low-friction reactions (*"I relate"*, *"Sending strength"*, *"Helpful"*).
* **Structured Prompts & "Low-Stakes" Threads:** Weekly gentle conversation starters (e.g., *"What's one small win from this week?"* or *"Share a photo of your study setup"*) that allow participation without requiring deep emotional disclosure.

### Module B: Private Self-Understanding & Reflection
* **Private-by-Default Mood & Energy Check-Ins:** A 10-second check-in using nuanced emotional descriptors (e.g., *Overwhelmed, Restless, Grounded, Hopeful, Drained*) paired with context tags (*Sleep, Academics, Social, Finances, Health*).
* **Conversational Reflection Companion:** An optional, guided journaling prompt engine powered by a fine-tuned, safety-bounded LLM. It asks reflective, non-clinical questions (e.g., *"You tagged 'Academics' as draining three times this week—want to unpack what's driving that?"*) without diagnosing or acting as a therapist.
* **Non-Comparative Personal Growth Timeline:** A private visual timeline displaying mood patterns, completed campus activities, and reflection milestones. Strictly excludes streak counters (missing days never resets progress or triggers guilt notifications) and never compares a user against peers.
* **Weekly "Gentle Digest":** A private Sunday summary highlighting personal emotional patterns, triggers, and optional suggestions for relevant campus circles or events.

### Module C: Campus Experiences & Real-World Connection
* **Opt-In "Buddy Discovery" (Micro-Matching):** Matches 2–3 students based on shared low-pressure interests (e.g., *morning runs, board games, quiet library study sessions, coffee walks*) rather than clinical labels. Includes structured icebreakers and safety check-in prompts.
* **Collaborative Campus Challenges:** Non-competitive, collective goals (e.g., *"Campus-wide 10,000 minutes of screen-free walks"* or *"30 days of gratitude notes left around campus"*). Progress is pooled collectively rather than ranked individually.
* **Campus Wellness & Club Event Hub:** Unified calendar for university wellness workshops, peer support groups, and student club meetups with one-tap RSVP and anonymous question submission for speakers.

### Module D: Care Pathways & Crisis Escalation
* **Tiered Support Navigator:** A clear, jargon-free directory categorizing help by intensity:
  1. *Self-Guided Tools* (breathing exercises, grounding audio, study planners)
  2. *Peer Listeners* (trained student peer supporters)
  3. *Campus Counselling* (licensed university therapists)
  4. *External / Tele-Health Care* (vetted off-campus providers)
* **Frictionless Counsellor Booking & Consent-Based Handoff:** Students can view counsellor bios, specialties, and real-time availability to book directly. Before a session, students can toggle a **One-Tap Consent Share** to securely send their last 14 days of mood tags and reflection summaries to the counsellor so they don't have to repeat their story from scratch.
* **Geo-Aware Crisis Escalation Engine:** Real-time detection of acute distress keywords in reflections or posts immediately surfaces localized, 24/7 crisis resources (e.g., in India: *Tele-MANAS 14416*, *Vandrevala Foundation*, *iCall*, plus campus emergency security numbers; dynamically localized via IP/institution region).

### Module E: Safety, Moderation & Data Governance
* **Multi-Layer Content Moderation:**
  * *Layer 1 (Real-Time AI Pre-Screen):* Blocks hate speech, self-harm encouragement, doxxing, and harassment before posting.
  * *Layer 2 (Trained Student Moderators):* Peer leads equipped with a streamlined triage queue and trauma-informed response templates.
  * *Layer 3 (Clinical Escalation):* High-risk posts trigger private, supportive outreach workflows from campus wellness staff without publicly shaming the poster.
* **Anti-Bullying & Boundary Controls:** Keyword muting, instant one-tap block/hide, restricted DM permissions (DMs are disabled by default until mutual opt-in), and "Cool-Down" prompts when rapid hostile replies are detected.
* **Granular Privacy & Data Control Center:** Zero-knowledge encryption for private journals/check-ins (institutional admins cannot read individual student journals). Students can export or permanently purge all personal data in one click.

---

## 4. Institutional SaaS & Admin Capabilities
* **Campus Space Customization:** Branded university hub, SSO integration (SAML 2.0 / OAuth), and custom emergency protocol configuration.
* **Anonymized Macro-Trends Dashboard:** Aggregated, differential-privacy-protected insights (minimum cohort size $n \ge 25$) showing campus-wide stress spikes (e.g., *Engineering sophomore stress up 18% during midterms*) to help administrators allocate resources proactively.
* **Counsellor Coordination Suite:** Calendar sync, automated SMS/email reminders to cut no-shows, triage priority tagging, and encrypted session prep notes.

---

## 5. Recommended Tech Stack

### Frontend (Cross-Platform Mobile & Web)
* **Mobile App:** **React Native (Expo)** with **TypeScript** — Single codebase for iOS and Android with smooth animations (`Reanimated`) for calming micro-interactions.
* **Web Portals (Student Web, Counsellor & Admin Dashboards):** **Next.js (React)** + **Tailwind CSS** + **Shadcn UI** — Fast, accessible (WCAG 2.1 AA compliant), and responsive.
* **State & Local Caching:** **TanStack Query** + **WatermelonDB / SQLite** (for offline-first private journaling and instant load times).

### Backend & Real-Time Infrastructure
* **API Gateway & Core Services:** **Node.js (NestJS)** or **Go** — Modular microservices architecture separating *Community Service*, *Private Journal Service*, and *Clinical/Care Service* for strict data isolation.
* **Real-Time Messaging & Presence:** **WebSockets (Socket.io)** backed by **Redis Pub/Sub** for live circle discussions and moderated peer chats.
* **Authentication & Institutional SSO:** **Auth0** or **Keycloak** supporting SAML 2.0, OIDC, and institutional `.edu` / university domain verification.

### Databases & Storage
* **Primary Relational DB:** **PostgreSQL** — Stores user accounts, circle memberships, bookings, and institutional configurations with Row-Level Security (RLS).
* **Encrypted Private Journal Store:** Separate **PostgreSQL** instance with **AWS KMS / HashiCorp Vault** envelope encryption so private reflections are cryptographically isolated from community data.
* **Search & Discovery:** **Meilisearch** or **OpenSearch** for fast, typo-tolerant search across circles, events, and support resources.

### AI, Safety & Analytics
* **Moderation & Safety Classifier:** Fine-tuned lightweight transformer (e.g., **DeBERTa-v3** / **Llama-Guard**) hosted on **AWS SageMaker / vLLM** for sub-150ms toxicity, bullying, and self-harm detection.
* **Conversational Reflection Engine:** **Gemini API / Claude API** with strict system guardrails, PII redaction middleware (**Microsoft Presidio**), and zero data retention agreements.
* **Privacy-Preserving Analytics:** **ClickHouse** + **PostHog (Self-Hosted)** with automated k-anonymity aggregation pipelines for university dashboards.

### Cloud, DevOps & Compliance
* **Infrastructure:** **AWS** (EKS / ECS Fargate) in region-specific data centers (e.g., `ap-south-1` Mumbai for Indian universities) to comply with local data residency laws (DPDP Act, GDPR, HIPAA/FERPA readiness).
* **Monitoring & Incident Response:** **OpenTelemetry**, **Datadog**, and **Sentry**.

---

## 6. Impact Measurement & Success Metrics (KPIs)

To ensure MindSpace drives genuine well-being rather than addictive screen time, metrics are organized around voluntary value and real-world support outcomes:

| Impact Pillar | Primary Metrics | Target / Guardrail |
| :--- | :--- | :--- |
| **Repeat Voluntary Participation** | • **Non-Notification Return Rate:** % of weekly active users opening the app organically (without push notification triggers).<br>• **30-Day & 90-Day Cohort Retention.** | • **> 55%** organic return rate.<br>• **> 40%** 90-day retention during active semesters. |
| **Supportive Connections Formed** | • **Meaningful Circle Contributions:** % of users posting or reacting supportively in at least 1 circle per week.<br>• **Buddy / Event Conversion:** % of online buddy matches or RSVPs resulting in confirmed real-world meetup check-ins. | • **> 35%** weekly active participation.<br>• **> 50%** RSVP-to-attendance conversion. |
| **Help-Seeking & Early Care** | • **Care Pathway Conversion:** % of high-distress users who explore support tiers and book a peer listener or counsellor.<br>• **Pre-Session Consent Share Rate:** % of booked students sharing mood timelines with counsellors.<br>• **Counselling No-Show Reduction.** | • **2x increase** in first-time counselling bookings compared to static campus portals.<br>• **< 12%** appointment no-show rate. |
| **Platform Safety & Trust** | • **Pre-Screen Catch Rate:** % of policy-violating posts blocked prior to publication.<br>• **Median Escalation Response Time** for severe distress flags. | • **> 96%** automated pre-screen accuracy.<br>• **< 5 minutes** for crisis resource delivery & triage alert. |

---

## 7. Phased Rollout Roadmap

1. **Phase 1 — Campus Pilot (Months 1–3):** Launch with 1–2 partner universities. Core features: SSO onboarding, 10 curated student-led interest circles, private check-ins, growth timeline, and geo-localized crisis directory.
2. **Phase 2 — Care & Campus Integration (Months 4–6):** Roll out Counsellor Booking Portal, One-Tap Consent Handoff, Campus Event Hub, and Collaborative Challenges.
3. **Phase 3 — Scale & Institutional SaaS (Months 7–12):** Launch Opt-In Buddy Discovery, AI-assisted moderation suite for student leads, and the Anonymized Institutional Analytics Dashboard for multi-campus expansion.