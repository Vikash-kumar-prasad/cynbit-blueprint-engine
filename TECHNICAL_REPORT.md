# Technical Report — Cynbit Project Blueprint & Scope Engine

**Assessment:** Full Stack Developer Intern — Improve Cynbit's Website  
**Target Website:** [https://cynbit.in](https://cynbit.in)  
**Audit Date:** 29 December 2026  
**Deliverable:** Interactive Project Blueprint, Scope & AI ROI Engine (`cynbit-blueprint-engine`)

---

## 1. Executive Summary

An empirical audit of **Cynbit Technologies' (`cynbit.in`)** live website—inspecting HTTP response headers, SSR HTML payloads, stylesheet tokens, routes, forms, and accessibility attributes—revealed a clear, high-impact opportunity across **conversion, user experience, accessibility, and full-stack engineering**:

> Prospective clients navigating from `/services` or `/website-development` to `/contact` encounter **disconnected static package listings** and a **blank 5-field textarea form** (rendered with `style="opacity:0"` in SSR HTML), with no way to estimate AI Automation ROI, combine add-ons with GST and `50/30/20` milestones, or receive a shareable technical scope.

To solve this, I engineered the **Cynbit Project Blueprint & Scope Engine**—a full-stack Next.js (App Router) prototype styled with Cynbit's exact Material 3 deep-teal design system (`#006067`) that turns casual visitors into pre-scoped, server-verified engineering leads.

---

## 2. Problem Statement & Live Website Audit

### 2.1 Detected Production Stack
- **Framework:** Next.js App Router (`X-Powered-By: Next.js`, `Vary: rsc, next-router-state-tree`)
- **Reverse Proxy:** `nginx/1.24.0 (Ubuntu)`
- **Typography & Palette:** `Plus Jakarta Sans`, Material 3 tonal tokens (`#006067` primary, `#007b83` primary container, `#f1f4f4` / `#ebeeee` / `#ffffff` surfaces)
- **Site Footprint:** 83 URLs in `sitemap.xml`, GEO-enabled `robots.txt` (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `llms.txt` reference)

### 2.2 Key Findings

| ID | Severity | Category | Route(s) | Empirical Evidence | Prototype Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `CONV-01` | High | Conversion & UX | `/services`, `/contact` | `/services` has 0 interactive estimators; `/contact` only collects Name, Email, Company, Industry, and Message. | **Fixed** (Unified Blueprint Engine) |
| `UX-02` | High | Conversion & UX | `/contact` | Raw SSR HTML outputs `<form class="space-y-6" style="opacity:0">`, hiding the form until client hydration runs. | **Fixed** (SSR-visible `opacity: 1`) |
| `A11Y-03` | High | Accessibility | `/contact` | `<label>` elements omit `htmlFor` matching input `id` attributes. | **Fixed** (100% linked labels + `aria-describedby` + `aria-live`) |
| `SEC-04` | High | Security | All routes | Missing `HSTS`, `CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`; leaks `X-Powered-By: Next.js`. | **Fixed** (`next.config.ts` headers) |
| `A11Y-05` | Medium | Accessibility | `/`, `/services`, `/products` | Material Symbols font ligatures (`history_edu`, `expand_more`, `arrow_forward`) appear as raw text nodes inside links/buttons. | **Fixed** (Inline SVG icons with `aria-hidden="true"`) |
| `SEO-06` | Medium | SEO | `/`, `/contact` | Duplicate brand suffix in `<title>` (e.g., `Cynbit Technologies \| ... \| Cynbit Technologies`). | **Fixed** (Clean Metadata template) |
| `SEO-07` | Medium | Routing & Perf | `/about`, `/bitelevate` | `/about` returns HTTP `404` (content sits at `/story` & `/team`); `/bitelevate` serves `227.5 KB` raw HTML with 35 images (2.2× homepage). | **Documented** (Add 308 redirect + lazy-load sections) |

### 2.3 Raw SSR HTML Payload Snapshot

| Route | HTTP Status | Raw HTML Size | Images | Forms |
| :--- | :---: | :---: | :---: | :---: |
| `/` | 200 | 104.0 KB | 7 | 0 |
| `/services` | 200 | 80.2 KB | 7 | 0 |
| `/products` | 200 | 85.8 KB | 7 | 1 |
| `/website-development` | 200 | 120.3 KB | 7 | 1 |
| `/contact` | 200 | 67.6 KB | 7 | 1 |
| `/bitelevate` | 200 | 227.5 KB | 35 | 1 |
| `/about` | 404 | 16.6 KB | 0 | 0 |

---

## 3. Solution Design & User Flow

```text
Visitor lands on "/"
   │
   ├─► (Optional) 3-Click Smart Package Finder ──► Pre-selects track, tier & add-ons
   │
   ├─► Interactive Configurator (Web / AI Agents / SaaS / SEO)
   │      • Real Cynbit Launch Offer packages (₹4,999–₹35,000+)
   │      • Extra pages, add-ons, care plan, GST (18%), INR/USD, Standard vs. Sprint
   │      • Live AI Automation ROI Simulator (12-mo SVG projection)
   │      • Auto-generated Tech Stack + 4-Phase Delivery Roadmap
   │
   ├─► POST /api/blueprint/estimate (Debounced server-authoritative verification)
   │
   ├─► Submit Accessible Form ──► POST /api/inquiries (Zod + rate limit + server recalculation)
   │                                  │
   │                                  ├─► Generates unique ref: CYN-2026-XXXX
   │                                  ├─► Shareable PDF-ready Proposal: /blueprint/[ref]
   │                                  └─► Appears instantly in Internal Console: /leads
```

---

## 4. Technical Stack Choices & Rationale

| Layer | Choice | Why Chosen |
| :--- | :--- | :--- |
| **Framework** | Next.js 15 (App Router) + React 19 | Matches `cynbit.in`'s production framework—enabling drop-in adoption as `/blueprint` or `/estimate`. |
| **Language** | TypeScript (strict mode) | Shared domain contracts across pricing engine, Zod schemas, API routes, and UI components. |
| **Styling** | Tailwind CSS v4 | Mirrors Cynbit's existing Tailwind v4 + Material 3 token architecture (`#006067`). |
| **Charts & Icons** | Zero-dependency SVG + `lucide-react` | Avoids bloated chart libraries (`recharts`/`chart.js`), keeping JS bundle lean and CSP strict. |
| **Validation** | Zod | Single source of truth for request parsing and accessible field-level errors. |
| **Persistence** | Repository adapter (`src/lib/store.ts`) | Writes to `data/inquiries.json` locally and falls back safely to in-memory storage on read-only serverless runtimes (Vercel). Easily swappable with PostgreSQL/Prisma. |
| **Security** | `next.config.ts` headers + server recalculation | Fixes all 6 missing headers, disables `X-Powered-By`, prevents client-side price tampering, and rate-limits `POST /api/inquiries` (10 req/min/IP). |
| **Testing** | Node.js built-in test runner (`node:test`) | Zero extra test framework overhead; verifies exact GST, milestone rounding, ROI math, and deduplication. |

---

## 5. Implementation Highlights

1. **Exact Milestone Integrity (Zero Rounding Drift)**
   - Cynbit's published commercial terms use a `50% / 30% / 20%` payment schedule.
   - `calculateEstimate()` computes `m1 = round(total * 0.5)`, `m2 = round(total * 0.3)`, and `m3 = total - m1 - m2`, guaranteeing `m1 + m2 + m3 === total` for every possible combination of package, add-ons, sprint fee, and GST.
2. **Server-Authoritative Pricing**
   - Even though the UI gives instant optimistic feedback, submitting a blueprint sends only configuration *IDs* (`estimateInput`). The server recomputes all totals via `calculateEstimate()` before saving—preventing payload manipulation.
3. **Zero-Network Font & Strict CSP**
   - By eliminating external third-party font requests and keeping `font-src 'self' data:` and `frame-ancestors 'none'`, the prototype builds cleanly offline and enforces strict Content Security Policy rules.
4. **Full Accessibility & Print Support**
   - Every form input pairs `htmlFor`/`id`, error messages bind via `aria-describedby`, live pricing uses `aria-live="polite"`, keyboard focus uses high-contrast teal outlines, and `/blueprint/[id]` renders a clean PDF proposal via `@media print`.

---

## 6. Verification & Results

- **Unit Tests (`npm test`):** 7/7 tests passing (exact `50/30/20` sum, accelerated sprint fee & duration reduction, add-on deduplication, invalid package error handling, ROI payback curve, recommender accuracy, INR/USD formatting).
- **Type Safety (`npm run typecheck`):** Strict TypeScript checks passing with 0 errors.
- **Production Build (`npm run build`):** All static and dynamic App Router routes compile cleanly.
- **Security Headers Check:** All 6 headers verified present (`HSTS`, `CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) with `X-Powered-By` removed.

---

## 7. Recommended Production Rollout for Cynbit

1. **Drop-in Integration:** Mount this module at `cynbit.in/estimate` and replace `/contact` CTA destinations from `/services` and `/products` with deep links (e.g., `/estimate?track=ai`).
2. **Database & CRM:** Replace `src/lib/store.ts` with PostgreSQL + Prisma and trigger email/WhatsApp notifications (via Resend / WhatsApp Cloud API) on `POST /api/inquiries`.
3. **Quick Wins on Existing Site:**
   - Add the 6 security headers in `nginx` or `next.config`.
   - Remove `style="opacity:0"` on `/contact`'s SSR `<form>` and bind `htmlFor` to input `id`s.
   - Add a `308 Permanent Redirect` from `/about` → `/story`.
   - Fix duplicate `| Cynbit Technologies` suffix in Next.js metadata templates.
   - Lazy-load below-the-fold sections and testimonials on `/bitelevate` to reduce its 227.5 KB initial HTML payload.
