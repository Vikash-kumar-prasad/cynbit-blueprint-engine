export type ServiceTrackId = "web" | "ai" | "saas" | "growth";
export type Currency = "INR" | "USD";
export type TimelineMode = "standard" | "accelerated";

export interface ServiceTrack {
  id: ServiceTrackId;
  label: string;
  shortLabel: string;
  description: string;
  tagline: string;
  badge: string;
}

export interface PackageOption {
  id: string;
  track: ServiceTrackId;
  name: string;
  tagline: string;
  offerPriceInr: number;
  regularPriceInr: number;
  baseWeeks: number;
  includedPages?: number;
  recommended?: boolean;
  isStartingAt?: boolean;
  isVerifiedCynbitPrice: boolean;
  features: string[];
  stack: string[];
}

export interface AddonOption {
  id: string;
  name: string;
  description: string;
  priceInr: number;
  tracks: ServiceTrackId[];
  addedDays: number;
  isVerifiedCynbitPrice: boolean;
  priceLabel?: string;
}

export interface CarePlan {
  id: string;
  name: string;
  monthlyInr: number;
  summary: string;
  highlights: string[];
}

export const USD_EXCHANGE_RATE = 84;
export const GST_RATE = 0.18;
export const EXTRA_PAGE_PRICE_INR = 1125; // Midpoint of Cynbit's ₹750–₹1,500 range
export const LAUNCH_OFFER_DEADLINE = "31 January 2027";
export const LAUNCH_OFFER_MAX_SLOTS = 10;

export const SERVICE_TRACKS: ServiceTrack[] = [
  {
    id: "web",
    label: "Website Development",
    shortLabel: "Websites",
    description:
      "Fast, SEO-ready business websites, e-commerce storefronts, and launch packages built on modern React & Next.js.",
    tagline: "Launch Offer active for first 10 confirmed projects",
    badge: "From ₹4,999",
  },
  {
    id: "ai",
    label: "AI Automation & Agents",
    shortLabel: "AI Agents",
    description:
      "Autonomous lead agents, RAG knowledge assistants, document extraction pipelines, and WhatsApp/voice workflows.",
    tagline: "Includes live ROI & payback projection",
    badge: "Flagship",
  },
  {
    id: "saas",
    label: "Custom SaaS & Cloud",
    shortLabel: "SaaS & Cloud",
    description:
      "Full-stack web platforms, internal dashboards, multi-tenant portals, and resilient AWS/Azure infrastructure.",
    tagline: "Engineered with 50/30/20 milestone delivery",
    badge: "From ₹35,000+",
  },
  {
    id: "growth",
    label: "Technical SEO & Growth",
    shortLabel: "SEO & Growth",
    description:
      "Core Web Vitals optimization, GEO/LLM-index readiness, structured schema, and conversion funnel engineering.",
    tagline: "Pairs with robots.txt + llms.txt indexing",
    badge: "High ROI",
  },
];

export const PACKAGES: PackageOption[] = [
  // Verified Cynbit Launch Offer packages from https://cynbit.in/website-development
  {
    id: "launch-website",
    track: "web",
    name: "Launch Website",
    tagline: "For professionals, early-stage startups, and local businesses.",
    offerPriceInr: 4999,
    regularPriceInr: 9999,
    baseWeeks: 1.5,
    includedPages: 3,
    isVerifiedCynbitPrice: true,
    features: [
      "Up to 3 responsive website pages",
      "Mobile-first clean UI/UX",
      "Contact form & WhatsApp integration",
      "Basic on-page SEO setup",
      "2 consolidated revision rounds",
    ],
    stack: ["Next.js", "Tailwind CSS", "Vercel", "Resend"],
  },
  {
    id: "business-website",
    track: "web",
    name: "Business Website",
    tagline: "For growing companies needing credibility, analytics, and lead capture.",
    offerPriceInr: 9999,
    regularPriceInr: 17999,
    baseWeeks: 2.5,
    includedPages: 7,
    recommended: true,
    isVerifiedCynbitPrice: true,
    features: [
      "Up to 7 customised website pages",
      "Customised UI/UX & responsive system",
      "Contact form, WhatsApp & basic integrations",
      "On-page SEO & analytics setup",
      "Optional CMS integration",
    ],
    stack: ["Next.js App Router", "Tailwind CSS", "Analytics", "Sanity / MDX"],
  },
  {
    id: "business-pro",
    track: "web",
    name: "Business Pro",
    tagline: "For established brands seeking premium aesthetics and content control.",
    offerPriceInr: 19999,
    regularPriceInr: 29999,
    baseWeeks: 4,
    includedPages: 12,
    isVerifiedCynbitPrice: true,
    features: [
      "Up to 12 website pages",
      "Premium UI/UX & smooth motion system",
      "CMS integration & advanced SEO",
      "Analytics, WhatsApp & structured lead capture",
      "Advanced third-party integrations",
    ],
    stack: ["Next.js", "TypeScript", "Headless CMS", "PostHog", "Cloud CDN"],
  },
  {
    id: "ecommerce-website",
    track: "web",
    name: "E-commerce Website",
    tagline: "Complete online storefront ready for orders and payments.",
    offerPriceInr: 24999,
    regularPriceInr: 39999,
    baseWeeks: 5,
    includedPages: 10,
    isVerifiedCynbitPrice: true,
    features: [
      "Up to 25 initial products & catalogue",
      "Shopping cart & streamlined checkout",
      "Payment gateway integration",
      "Order management & admin access",
      "Responsive design & basic SEO",
    ],
    stack: ["Next.js", "PostgreSQL", "Prisma", "Razorpay / Cashfree", "S3"],
  },

  // AI Automation & Autonomous Agents (illustrative prototype pricing anchored to Cynbit service suite)
  {
    id: "ai-lead-agent",
    track: "ai",
    name: "AI Lead & Support Agent",
    tagline: "24/7 autonomous lead qualification across web chat and WhatsApp.",
    offerPriceInr: 29999,
    regularPriceInr: 45000,
    baseWeeks: 3,
    recommended: true,
    isStartingAt: true,
    isVerifiedCynbitPrice: false,
    features: [
      "Brand-trained RAG knowledge base",
      "Lead scoring & automatic CRM sync",
      "Human-handoff triggers & transcript logs",
      "WhatsApp & web widget deployment",
      "Guardrails & hallucination monitoring",
    ],
    stack: ["Next.js", "Node.js", "OpenAI / Gemini API", "pgvector", "Redis"],
  },
  {
    id: "ai-doc-pipeline",
    track: "ai",
    name: "Document & Workflow Automation",
    tagline: "Extract structured data from PDFs, invoices, and emails automatically.",
    offerPriceInr: 45000,
    regularPriceInr: 68000,
    baseWeeks: 4.5,
    isStartingAt: true,
    isVerifiedCynbitPrice: false,
    features: [
      "Automated OCR + LLM field extraction",
      "Validation rules & exception review queue",
      "ERP / Google Sheets / webhook sync",
      "Audit logs & accuracy metrics dashboard",
    ],
    stack: ["Python / FastAPI", "LangGraph", "PostgreSQL", "Docker", "AWS S3"],
  },
  {
    id: "ai-voice-suite",
    track: "ai",
    name: "Multi-Agent & Voice Ops Suite",
    tagline: "Enterprise autonomous agents with voice support and tool orchestration.",
    offerPriceInr: 79999,
    regularPriceInr: 120000,
    baseWeeks: 7,
    isStartingAt: true,
    isVerifiedCynbitPrice: false,
    features: [
      "Real-time voice agent & call summaries",
      "Multi-step tool calling across SaaS stack",
      "Role-based access & usage analytics",
      "Zero-trust API gateway & observability",
    ],
    stack: ["Next.js", "Python", "Realtime Audio API", "Kafka / Queue", "AWS"],
  },

  // Custom SaaS & Cloud (starting price verified at ₹35,000+ from cynbit.in)
  {
    id: "custom-web-app",
    track: "saas",
    name: "Custom Web Application",
    tagline: "Tailored portals, internal tools, and SaaS MVPs around your workflows.",
    offerPriceInr: 35000,
    regularPriceInr: 59999,
    baseWeeks: 6,
    recommended: true,
    isStartingAt: true,
    isVerifiedCynbitPrice: true,
    features: [
      "Custom frontend & backend APIs",
      "Relational database & schema design",
      "User authentication & admin dashboard",
      "API integrations & business workflows",
      "Production deployment & documentation",
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Docker", "AWS"],
  },
  {
    id: "enterprise-saas",
    track: "saas",
    name: "Multi-Tenant SaaS Platform",
    tagline: "Production-grade B2B SaaS with billing, RBAC, and telemetry.",
    offerPriceInr: 85000,
    regularPriceInr: 135000,
    baseWeeks: 10,
    isStartingAt: true,
    isVerifiedCynbitPrice: false,
    features: [
      "Tenant isolation, RBAC & SSO-ready auth",
      "Subscription billing & webhook retries",
      "Automated CI/CD & staging environments",
      "Observability, error tracking & load testing",
    ],
    stack: ["Next.js", "Node.js", "PostgreSQL", "Redis", "Stripe / Cashfree", "AWS ECS"],
  },

  // Technical SEO & Growth (illustrative prototype pricing)
  {
    id: "seo-foundation",
    track: "growth",
    name: "Technical SEO & GEO Sprint",
    tagline: "Fix crawlability, Core Web Vitals, schema, and AI-search indexing.",
    offerPriceInr: 12999,
    regularPriceInr: 22000,
    baseWeeks: 2,
    recommended: true,
    isVerifiedCynbitPrice: false,
    features: [
      "Core Web Vitals & bundle audit + fixes",
      "Structured JSON-LD & sitemap optimization",
      "llms.txt & AI crawler (GEO) readiness",
      "Security header & accessibility hardening",
    ],
    stack: ["Lighthouse", "Next.js Metadata", "Schema.org", "Search Console"],
  },
  {
    id: "growth-cro-engine",
    track: "growth",
    name: "Conversion & Analytics Engine",
    tagline: "Turn static traffic into qualified pipeline with interactive funnels.",
    offerPriceInr: 24999,
    regularPriceInr: 38000,
    baseWeeks: 3.5,
    isVerifiedCynbitPrice: false,
    features: [
      "Interactive calculator / lead-scoping funnel",
      "Event taxonomy & funnel attribution",
      "A/B test setup for hero & CTA flows",
      "CRM handoff & Slack/Email instant alerts",
    ],
    stack: ["Next.js", "PostHog", "GA4", "Zod APIs", "CRM Webhooks"],
  },
];

export const ADDONS: AddonOption[] = [
  {
    id: "landing-page",
    name: "Dedicated Landing Page",
    description: "High-converting campaign or product launch landing page.",
    priceInr: 2999,
    tracks: ["web", "growth", "saas"],
    addedDays: 3,
    isVerifiedCynbitPrice: true,
  },
  {
    id: "website-redesign",
    name: "Existing Site Redesign",
    description: "Refresh legacy UI/UX into a responsive modern design system.",
    priceInr: 4999,
    tracks: ["web", "growth"],
    addedDays: 5,
    isVerifiedCynbitPrice: true,
    priceLabel: "₹4,999 onwards",
  },
  {
    id: "cms-integration",
    name: "Blog / CMS Integration",
    description: "Publish articles and case studies without touching code.",
    priceInr: 2999,
    tracks: ["web", "saas", "growth"],
    addedDays: 3,
    isVerifiedCynbitPrice: true,
    priceLabel: "₹2,999 onwards",
  },
  {
    id: "payment-gateway",
    name: "Payment Gateway Setup",
    description: "Razorpay / Cashfree / Stripe checkout with webhook verification.",
    priceInr: 2499,
    tracks: ["web", "saas"],
    addedDays: 2,
    isVerifiedCynbitPrice: true,
    priceLabel: "₹2,499 onwards",
  },
  {
    id: "whatsapp-automation",
    name: "WhatsApp Automation",
    description: "Instant lead acknowledgements and follow-up flows on WhatsApp.",
    priceInr: 2999,
    tracks: ["web", "ai", "saas", "growth"],
    addedDays: 3,
    isVerifiedCynbitPrice: true,
    priceLabel: "₹2,999 onwards",
  },
  {
    id: "website-migration",
    name: "Website Migration",
    description: "Zero-downtime move with 301 redirects and DNS verification.",
    priceInr: 1999,
    tracks: ["web", "growth"],
    addedDays: 2,
    isVerifiedCynbitPrice: true,
    priceLabel: "₹1,999 onwards",
  },
  {
    id: "rag-assistant",
    name: "Embedded AI Site Concierge",
    description: "Context-aware chatbot trained on your docs, FAQs, and services.",
    priceInr: 9999,
    tracks: ["web", "saas", "ai"],
    addedDays: 6,
    isVerifiedCynbitPrice: false,
  },
  {
    id: "crm-webhook-sync",
    name: "CRM & Lead Pipeline Sync",
    description: "Two-way sync with HubSpot, Zoho, Airtable, or custom APIs.",
    priceInr: 4999,
    tracks: ["web", "ai", "saas", "growth"],
    addedDays: 4,
    isVerifiedCynbitPrice: false,
  },
  {
    id: "security-a11y-pack",
    name: "Security & WCAG AA Hardening",
    description: "CSP/HSTS headers, form labels, keyboard nav, and Lighthouse 95+.",
    priceInr: 3499,
    tracks: ["web", "saas", "growth", "ai"],
    addedDays: 3,
    isVerifiedCynbitPrice: false,
  },
];

export const CARE_PLANS: CarePlan[] = [
  {
    id: "none",
    name: "No monthly plan",
    monthlyInr: 0,
    summary: "Includes standard post-launch bug-fix warranty only.",
    highlights: ["Defined warranty window", "Self-managed post handover"],
  },
  {
    id: "basic-care",
    name: "Basic Care",
    monthlyInr: 499,
    summary: "Backups and basic uptime monitoring.",
    highlights: ["Scheduled backups", "Uptime alerts", "SSL & domain check"],
  },
  {
    id: "growth-care",
    name: "Growth Care",
    monthlyInr: 999,
    summary: "Updates, backups, and minor monthly changes.",
    highlights: ["Dependency updates", "Minor content edits", "Monthly health note"],
  },
  {
    id: "priority-care",
    name: "Priority Care",
    monthlyInr: 1999,
    summary: "Priority engineering support and proactive maintenance.",
    highlights: ["Priority SLA", "Performance audits", "Security patching"],
  },
];

export function getPackageById(id: string): PackageOption | undefined {
  return PACKAGES.find((p) => p.id === id);
}

export function getAddonsByIds(ids: string[]): AddonOption[] {
  const unique = new Set(ids);
  return ADDONS.filter((a) => unique.has(a.id));
}

export function getCarePlanById(id: string): CarePlan {
  return CARE_PLANS.find((c) => c.id === id) ?? CARE_PLANS[0];
}
