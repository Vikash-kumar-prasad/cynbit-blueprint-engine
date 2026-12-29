export interface AuditFinding {
  id: string;
  severity: "high" | "medium" | "low";
  category: "Conversion & UX" | "Accessibility" | "Security" | "SEO & Performance";
  title: string;
  affectedUrl: string;
  evidence: string;
  impact: string;
  fixInPrototype: string;
  fixed: boolean;
}

export const AUDIT_DATE = "29 December 2026";
export const AUDITED_DOMAIN = "https://cynbit.in";

export const PAGE_PAYLOADS = [
  { route: "/", htmlKb: 104.0, images: 7, forms: 0, status: 200 },
  { route: "/services", htmlKb: 80.2, images: 7, forms: 0, status: 200 },
  { route: "/products", htmlKb: 85.8, images: 7, forms: 1, status: 200 },
  { route: "/website-development", htmlKb: 120.3, images: 7, forms: 1, status: 200 },
  { route: "/contact", htmlKb: 67.6, images: 7, forms: 1, status: 200 },
  { route: "/bitelevate", htmlKb: 227.5, images: 35, forms: 1, status: 200 },
  { route: "/about", htmlKb: 16.6, images: 0, forms: 0, status: 404 },
];

export const SECURITY_HEADERS_COMPARISON = [
  { header: "Strict-Transport-Security", liveSite: "Missing", prototype: "max-age=63072000; includeSubDomains; preload" },
  { header: "Content-Security-Policy", liveSite: "Missing", prototype: "Strict self + frame-ancestors 'none'" },
  { header: "X-Frame-Options", liveSite: "Missing", prototype: "DENY" },
  { header: "X-Content-Type-Options", liveSite: "Missing", prototype: "nosniff" },
  { header: "Referrer-Policy", liveSite: "Missing", prototype: "strict-origin-when-cross-origin" },
  { header: "Permissions-Policy", liveSite: "Missing", prototype: "camera=(), microphone=(), geolocation=()" },
  { header: "X-Powered-By", liveSite: "Next.js (leaked)", prototype: "Disabled (poweredByHeader: false)" },
];

export const AUDIT_FINDINGS: AuditFinding[] = [
  {
    id: "conv-01",
    severity: "high",
    category: "Conversion & UX",
    title: "Disconnected scoping across /services, /website-development, and /contact",
    affectedUrl: "/services & /contact",
    evidence:
      "/contact renders a generic 5-field form (Full Name, Email, Company, Industry, Message) with no project type, budget, or timeline selectors. /services has 0 interactive estimators.",
    impact:
      "Prospects landing on AI Automation or Custom Software pages hit a blank textarea, increasing friction and producing unqualified leads that require back-and-forth emails.",
    fixInPrototype:
      "Unified Project Blueprint Engine with 3-click smart recommender, real Launch Offer pricing calculator, AI ROI estimator, and structured inquiry handoff with server-side reference IDs.",
    fixed: true,
  },
  {
    id: "ux-02",
    severity: "high",
    category: "Conversion & UX",
    title: "SSR contact form renders with inline style=\"opacity:0\"",
    affectedUrl: "/contact",
    evidence:
      "Raw SSR HTML contains <form class=\"space-y-6\" style=\"opacity:0\"> before client-side motion hydration reveals it.",
    impact:
      "Users on slow networks, restricted JS environments, or delayed hydration see an invisible form where the primary conversion CTA should be.",
    fixInPrototype:
      "All interactive forms render immediately visible (opacity: 1) in SSR HTML with progressive enhancement and zero hydration blocking.",
    fixed: true,
  },
  {
    id: "a11y-03",
    severity: "high",
    category: "Accessibility",
    title: "Form labels lack explicit htmlFor / id association",
    affectedUrl: "/contact",
    evidence:
      "Labels like <label>Full Name</label> are rendered as siblings without htmlFor matching input id attributes.",
    impact:
      "Screen readers cannot reliably announce field names, and clicking a label does not focus its corresponding input.",
    fixInPrototype:
      "Every input, textarea, select, and checkbox uses linked htmlFor/id pairs, aria-describedby error text, and aria-live=\"polite\" price summaries.",
    fixed: true,
  },
  {
    id: "sec-04",
    severity: "high",
    category: "Security",
    title: "Missing standard HTTP security headers & leaked X-Powered-By",
    affectedUrl: "All routes (/)",
    evidence:
      "Response headers from nginx/1.24.0 expose X-Powered-By: Next.js and omit HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and Permissions-Policy.",
    impact:
      "Increases clickjacking, MIME-sniffing, and downgrade exposure while leaking framework version details.",
    fixInPrototype:
      "All 6 hardening headers configured via next.config.ts async headers() with poweredByHeader: false.",
    fixed: true,
  },
  {
    id: "a11y-05",
    severity: "medium",
    category: "Accessibility",
    title: "Icon font ligatures pollute accessible names and text extraction",
    affectedUrl: "/, /services, /products",
    evidence:
      "Material Symbols text nodes like \"history_edu Our Story\", \"expand_more\", and \"arrow_forward\" appear inline in accessible names and scraped snippets.",
    impact:
      "Screen readers announce raw ligature tokens alongside visible labels, degrading navigation clarity.",
    fixInPrototype:
      "All decorative icons use crisp inline SVG (Lucide) with aria-hidden=\"true\".",
    fixed: true,
  },
  {
    id: "seo-06",
    severity: "medium",
    category: "SEO & Performance",
    title: "Duplicate brand suffix in <title> tags",
    affectedUrl: "/ & /contact",
    evidence:
      "Homepage title renders \"Cynbit Technologies | AI Automation & Software Solutions Jaipur | Cynbit Technologies\" — brand repeated twice due to Next.js title template overlap.",
    impact:
      "Wastes SERP character budget and truncates primary keywords in search snippets.",
    fixInPrototype:
      "Clean Next.js Metadata API template (\"%s | Cynbit Blueprint\") with zero duplicate brand suffixes.",
    fixed: true,
  },
  {
    id: "seo-07",
    severity: "medium",
    category: "SEO & Performance",
    title: "Missing /about redirect & heavy /bitelevate HTML payload",
    affectedUrl: "/about (404), /bitelevate (227 KB)",
    evidence:
      "Common path /about returns HTTP 404 (content lives at /story and /team). /bitelevate delivers 227.5 KB raw HTML and 35 images (2.2x homepage weight).",
    impact:
      "Missed backlinks/direct navigation to /about and heavier initial parse/LCP on the flagship internship funnel.",
    fixInPrototype:
      "Documented remediation plan in Technical Report: add 308 redirect /about → /story, lazy-load below-the-fold BitElevate sections.",
    fixed: false,
  },
];
