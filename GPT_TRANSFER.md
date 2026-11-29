# MindSpace — Feature-Rich Full Stack Project

Transfer this entire project to ChatGPT, Codex, Cursor, or any AI assistant
to continue developing, debugging, or extending it.

## 1. What this project is

MindSpace is a **student-first emotional well-being platform** — a full-stack
Next.js 15 application with a light, warm, premium UI, Framer Motion animations
throughout, and a working backend API.

## 2. Features

| Feature | Description |
|---------|-------------|
| Home | Animated hero, mood preview, stats, features grid, breathing room |
| Check-in | Mood selector, context tags, notes, 60s guided breathing circle |
| Circles | Browse, filter, join circles (confetti on join), create new circles |
| Journal | Write private entries, view history with mood badges |
| Growth | Weekly mood heatmap, milestone timeline, privacy assurance |
| Care | 4-tier care navigator + 24/7 crisis resources with phone links |

## 3. File tree

```
mindspace/
├── src/
│   ├── types/index.ts              # Shared TypeScript types
│   ├── lib/
│   │   ├── utils.ts                # cn() utility (clsx + tailwind-merge)
│   │   ├── api.ts                  # Frontend API client
│   │   └── store.ts                # Backend data store (JSON persistence)
│   ├── components/
│   │   ├── ui/                     # shadcn-style primitives
│   │   │   ├── button.tsx          # Animated buttons (accent/outline/ghost)
│   │   │   ├── card.tsx            # Glassmorphism cards with hover lifts
│   │   │   ├── input.tsx           # Styled inputs & textareas
│   │   │   ├── badge.tsx           # Status badges (soft/outline/solid)
│   │   │   ├── avatar.tsx          # Avatar with fallback
│   │   │   └── mood-selector.tsx   # Mood picker, tag selector, breathing circle
│   │   ├── layout/
│   │   │   ├── navbar.tsx          # Glassmorphism nav with mobile menu
│   │   │   └── footer.tsx          # Multi-column footer with links
│   │   └── (page components inline)
│   ├── app/
│   │   ├── layout.tsx              # Root layout with Navbar + Footer
│   │   ├── page.tsx                # Landing page (hero, stats, features, breathing, CTA)
│   │   ├── check-in/page.tsx       # Animated mood check-in + breathing
│   │   ├── circles/page.tsx        # Browse, filter, join, create circles + confetti
│   │   ├── journal/page.tsx        # Private journal entries
│   │   ├── growth/page.tsx         # Mood heatmap + milestone timeline
│   │   ├── care/page.tsx           # Care tiers + crisis resources
│   │   ├── globals.css             # Light theme tokens + animations
│   │   └── api/
│   │       ├── health/route.ts     # GET /api/health
│   │       ├── check-ins/route.ts  # GET/POST /api/check-ins (Zod validated)
│   │       ├── circles/route.ts    # GET/POST /api/circles
│   │       ├── circles/join/route.ts  # PUT /api/circles/join
│   │       └── care/route.ts       # GET /api/care
│   ├── data/                       # Auto-created JSON persistence
├── tailwind.config.ts              # Light theme design system
├── postcss.config.js
├── next.config.js
├── tsconfig.json
├── package.json
├── .env.example
├── DEPLOY.md                       # Deployment guide
└── GPT_TRANSFER.md                 # This file
```

## 4. API quick-reference

```
GET    /api/health                              → service status + store stats
GET    /api/check-ins?userId=demo_student       → list check-ins + moods + tags
POST   /api/check-ins  {userId,mood,tags[],note?} → save a check-in (userId must be "demo_student")
GET    /api/circles                             → list all circles
POST   /api/circles  {title,description,tag,userId,isPrivate?} → create circle
PUT    /api/circles/join {circleId}             → join a circle (+1 member)
GET    /api/care                                → care tiers + crisis resources
```

Moods: `overwhelmed | restless | grounded | hopeful | drained | anxious`

## 5. Example prompts to give the AI

- "Add Prisma/PostgreSQL to `src/lib/store.ts` keeping the same exported functions."
- "Add NextAuth.js / Clerk authentication to all mutating API routes."
- "Add a `/api/weekly-digest` route that aggregates moods over 7 days."
- "Write React hooks (useCheckIns, useCircles) that call these APIs."
- "Add WebSocket real-time chat to circles using Socket.io."
- "Add a weekly digest email cron job."
- "Add an admin dashboard for campus wellness teams."
- "Add dark mode toggle persistence."

## 6. Testing the API (curl)

```bash
# Health
curl http://localhost:3000/api/health

# Care + crisis resources
curl http://localhost:3000/api/care

# Create a check-in (userId must be "demo_student")
curl -X POST http://localhost:3000/api/check-ins \
  -H "Content-Type: application/json" \
  -d '{"userId":"demo_student","mood":"grounded","tags":["sleep"],"note":"Had a good day"}'

# List check-ins
curl "http://localhost:3000/api/check-ins?userId=demo_student"

# Create a circle
curl -X POST http://localhost:3000/api/circles \
  -H "Content-Type: application/json" \
  -d '{"title":"First-Year Adjustment","description":"New campus life","tag":"New students","userId":"demo_student"}'

# Join a circle
curl -X PUT http://localhost:3000/api/circles/join \
  -H "Content-Type: application/json" \
  -d '{"circleId":"circle_..."}'
```

## 7. Tech stack

- **Framework:** Next.js 15 (App Router)
- **Frontend:** React 19, Tailwind CSS, Framer Motion (animations)
- **Icons:** Lucide React
- **Backend:** Next.js API Routes + file-based JSON store
- **Validation:** Zod
- **Deploy:** Vercel, Railway, Render, Docker, or any Node.js host

## 8. Local development

```bash
cp .env.example .env
npm install
npm run dev
# Open http://localhost:3000
```

## 9. Production build

```bash
npm run build
npm start
```

## 10. Theme

**Light theme** — warm cream canvas (`#fdfbf7`), white surfaces, terracotta/gold accent (`#d97706`), soft teal support (`#0f766e`), Playfair Display serif headings, Inter body text, glassmorphism cards, Framer Motion animations throughout.
