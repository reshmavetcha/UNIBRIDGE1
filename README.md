# UniBridge — The Student Connection Ecosystem

> **Your Campus. Your Connections. Your Growth.**

UniBridge is a modern, AI-powered full-stack web platform connecting college students, seniors, juniors, and mentors to exchange skills, assemble project teams, discover opportunities, share knowledge, and build a verified digital Skill Passport.

## Architecture

- **Frontend (`unibridge/frontend`)**: React 18 + TypeScript + Vite + Tailwind CSS v4 + React Router + Lucide Icons
- **Backend (`unibridge/backend`)**: Node.js + Express REST API with HMAC-SHA256 bearer auth, `crypto.scryptSync` password hashing, atomic JSON persistence (`backend/data/db.json`), weighted AI Team Matcher, notifications, Help Credits ledger, and server-side Gemini API integration
- **Single-Server Local Demo**: Express serves both `/api/*` and the built SPA (`frontend/dist`) on `http://localhost:4000`.

## Quick Start

```powershell
# 1. Build the frontend
npm --prefix unibridge/frontend run build

# 2. Start the full-stack server (API + Frontend on http://localhost:4000)
npm --prefix unibridge/backend start
```

For hot-reload development, run in two terminals:

```powershell
npm --prefix unibridge/backend run dev    # API on http://localhost:4000
npm --prefix unibridge/frontend run dev   # Vite on http://localhost:5173
```

## Environment Variables

### Backend (`unibridge/backend/.env`, see `.env.example`)
- `PORT` (default `4000`)
- `UNIBRIDGE_SECRET` — HMAC signing secret for auth tokens
- `GEMINI_API_KEY` — Server-side Google Gemini API key (never exposed to frontend). Without it, UniBuddy runs in DB-grounded smart fallback mode.
- `GEMINI_MODEL` — Defaults to `gemini-2.0-flash`

### Frontend (`unibridge/frontend/.env`, see `.env.example`)
- `VITE_API_URL` — Leave empty locally; set to your Render API URL when deploying frontend to Netlify.

## Demo Accounts (Illustrative Only)

| Role | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Student Demo** | `student@unibridge.demo` | `demo1234` | Dashboard, SkillSwap chat & reviews, AI Team Matcher, Opportunities, Senior Connect, Help Desk, Skill Passport, UniBuddy AI |
| **Admin Demo** | `admin@unibridge.demo` | `admin1234` | All student features + CRUD management on Opportunity Radar |

> **Demo Data Notice:** All seeded student profiles, statistics, project posts, and Opportunity Radar listings are illustrative demonstration data — not real university telemetry. Help Credits are non-monetary campus contribution points.

## Core Modules (Sidebar)

1. **Dashboard** (`/dashboard`) — Time-of-day greeting, KPIs, pending swaps & team invites, recommended teammates, opportunities, activity feed, notifications.
2. **SkillSwap** (`/skillswap`) — Teach/learn skills, mutual match recommendations, exchange requests, in-exchange **chat**, scheduling, and post-exchange **ratings & feedback**.
3. **Find Teammates / AI Team Matcher** (`/teammates`) — Weighted match calculator (Skills 50% · Interests 15% · Experience 15% · Availability 10% · Complementary 10%), transparent match breakdown & reasons, teammate invitations, plus the project recruitment feed.
4. **Opportunity Radar** (`/opportunities`) — Personalized fit scores, category/mode filters, deadline indicators, bookmarks, application tracking, and Admin CRUD.
5. **Senior Connect** (`/mentors`) — Branch/year/skill mentor filters, mentorship requests, **senior experience stories**, and Campus Q&A with likes & helpful marks.
6. **Campus Help Desk** (`/campus-help`) — Campus issue threads, peer responses, upvotes, likes, and mark-helpful rewards (+15 Help Credits).
7. **My Profile / Skill Passport** (`/profile`) — Shareable student identity with technical & soft skills, interests, projects, certifications, achievements, swap history, peer ratings, and Help Credits ledger.
8. **UniBuddy AI** (`/unibuddy`) — Contextual AI student assistant powered server-side by Gemini API (with DB-grounded fallback) returning clickable live DB recommendation cards.

## Deployment (Netlify + Render)

- **Backend (Render)**: Blueprint included in `unibridge/render.yaml`. Deploy `backend/` as a Node Web Service and set `GEMINI_API_KEY` + `UNIBRIDGE_SECRET`.
- **Frontend (Netlify)**: Config included in `unibridge/netlify.toml` (SPA redirect included). Set `VITE_API_URL` to your Render service URL.
