# Cynbit Blueprint Engine

**Interactive Project Scoping, Launch Offer Estimator & AI ROI Calculator** — a full-stack working prototype built for the **Cynbit Technologies Full Stack Developer Intern** assessment.

---

## Why This Prototype?

After auditing [cynbit.in](https://cynbit.in) from both a **user** and **developer** perspective (see [TECHNICAL_REPORT.md](./TECHNICAL_REPORT.md) and the live `/audit` route), the highest-leverage opportunity was bridging the gap between:

- `/services` (no interactive scoping or package finder)
- `/website-development` (static package list with no live total, GST, or milestone math)
- `/contact` (blank 5-field textarea form rendered with `style="opacity:0"` in SSR HTML and unlinked `<label>` tags)

This prototype unifies those flows into a single **server-verified Project Blueprint Engine** matching Cynbit's own Material 3 deep-teal palette (`#006067`) and Next.js App Router stack.

---

## Key Features

- **3-Click Smart Package Finder** — recommends the right track, tier, add-ons, and timeline.
- **Interactive Scope & Pricing Engine** — uses Cynbit's real Launch Offer packages (`₹4,999`–`₹35,000+`), extra pages, modular add-ons, monthly care plans (`₹499`/`₹999`/`₹1,999`), GST (18%) toggle, **INR/USD currency switch**, and exact **50% / 30% / 20% milestone split**.
- **AI Automation ROI Simulator** — interactive sliders + crisp zero-dependency SVG 12-month cumulative value chart.
- **Auto-Generated Architecture & Delivery Roadmap** — dynamic tech stack tags and 4-phase delivery plan.
- **Full-Stack Persistence & Shareable Proposals** — Zod-validated `POST /api/inquiries`, server-authoritative price recalculation, rate limiting, unique `CYN-2026-XXXX` reference codes, and print/PDF-ready `/blueprint/[id]` pages.
- **Internal Lead Pipeline Console (`/leads`)** — filter, search, live `PATCH` status transitions, and CSV export.
- **Live Audit Page (`/audit`)** — documents exact production findings from `cynbit.in` with before/after security header comparison.
- **Security & Accessibility Hardening** — all 6 HTTP security headers in `next.config.ts`, `poweredByHeader: false`, linked `htmlFor`/`id` labels, `aria-live` totals, and `aria-hidden` SVG icons.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript 5
- **Styling:** Tailwind CSS v4 (Material 3 tonal tokens matching `cynbit.in`)
- **Validation:** Zod
- **Icons:** Lucide React (crisp inline SVGs)
- **Persistence:** Repository pattern with local JSON file (`data/inquiries.json`) and automatic in-memory fallback for read-only serverless hosts (Vercel)
- **Testing:** Native Node.js test runner (`node --experimental-strip-types --test`)

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verification Commands

```bash
npm test          # Run unit tests for pricing, GST, milestones, ROI & recommender
npm run typecheck # Run TypeScript strict type checking
npm run build     # Build production bundle
```

---

## API Routes

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/blueprint/estimate` | Server-authoritative pricing, GST, milestone & stack calculation |
| `GET` | `/api/inquiries` | List scoped leads (`?status=` and `?q=` filters) |
| `POST` | `/api/inquiries` | Validate (Zod), rate-limit, recalculate server-side, persist & return Blueprint URL |
| `GET` | `/api/inquiries/[id]` | Retrieve single blueprint by ID or reference code |
| `PATCH` | `/api/inquiries/[id]` | Update lead pipeline status or notes |

---

## Deployment (Vercel)

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new) — Next.js is auto-detected.
3. Click **Deploy** (zero environment variables required for demo mode).
4. **Production DB upgrade path:** swap `src/lib/store.ts` with PostgreSQL/Prisma or Supabase while keeping all API routes and UI unchanged.

> **Pricing note:** Website Development Launch Offer rates (`₹4,999`, `₹9,999`, `₹19,999`, `₹24,999`, `₹35,000+`), add-on rates, care plans, and `50/30/20` milestone terms were verified from `https://cynbit.in/website-development` on **29 Dec 2026**. AI Automation, Enterprise SaaS, and SEO/Growth packages are clearly labeled as illustrative prototype tiers.
