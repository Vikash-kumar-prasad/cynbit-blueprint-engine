import {
  EXTRA_PAGE_PRICE_INR,
  GST_RATE,
  USD_EXCHANGE_RATE,
  getAddonsByIds,
  getCarePlanById,
  getPackageById,
  type Currency,
  type ServiceTrackId,
  type TimelineMode,
} from "./catalog.ts";

export interface EstimateInput {
  packageId: string;
  addonIds: string[];
  extraPages: number;
  carePlanId: string;
  timeline: TimelineMode;
  includeGst: boolean;
  currency: Currency;
}

export interface MilestoneItem {
  percent: number;
  label: string;
  description: string;
  amountInr: number;
}

export interface DeliveryPhase {
  phase: string;
  title: string;
  weeks: string;
  deliverable: string;
}

export interface EstimateBreakdown {
  packageId: string;
  packageName: string;
  track: ServiceTrackId;
  isStartingAt: boolean;
  isVerifiedCynbitPrice: boolean;
  baseOfferInr: number;
  baseRegularInr: number;
  extraPages: number;
  extraPagesInr: number;
  addons: { id: string; name: string; priceInr: number }[];
  addonsInr: number;
  timeline: TimelineMode;
  rushFeeInr: number;
  subtotalInr: number;
  regularSubtotalInr: number;
  promoSavingsInr: number;
  gstIncluded: boolean;
  gstAmountInr: number;
  totalInr: number;
  carePlanId: string;
  carePlanName: string;
  recurringMonthlyInr: number;
  estimatedWeeks: number;
  milestones: MilestoneItem[];
  recommendedStack: string[];
  deliveryPhases: DeliveryPhase[];
  currency: Currency;
  exchangeRate: number;
}

export interface RoiInput {
  teamSize: number;
  weeklyManualHoursPerPerson: number;
  hourlyCostInr: number;
  automationCaptureRate: number; // 0.3 to 0.8
  projectInvestmentInr: number;
  monthlyCareInr: number;
}

export interface RoiProjectionPoint {
  month: number;
  label: string;
  cumulativeSavingsInr: number;
  cumulativeCostInr: number;
  netInr: number;
}

export interface RoiResult {
  monthlyHoursSaved: number;
  monthlyCostSavedInr: number;
  annualCostSavedInr: number;
  annualNetSavingsInr: number;
  paybackMonths: number | null;
  roiPercent: number;
  timeline: RoiProjectionPoint[];
}

export interface RecommenderAnswers {
  goal: "presence" | "leads" | "automation" | "platform";
  stage: "early" | "growing" | "scale";
  urgency: "flexible" | "soon";
}

export interface RecommendationResult {
  track: ServiceTrackId;
  packageId: string;
  suggestedAddonIds: string[];
  timeline: TimelineMode;
  reason: string;
}

export function formatMoney(amountInr: number, currency: Currency = "INR"): string {
  if (currency === "USD") {
    const usd = Math.round(amountInr / USD_EXCHANGE_RATE);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(usd);
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amountInr));
}

export function calculateEstimate(input: EstimateInput): EstimateBreakdown {
  const pkg = getPackageById(input.packageId);
  if (!pkg) {
    throw new Error(`Unknown package id: ${input.packageId}`);
  }

  const safeExtraPages = Math.max(0, Math.min(30, Math.floor(input.extraPages || 0)));
  const selectedAddons = getAddonsByIds(input.addonIds || []);
  const carePlan = getCarePlanById(input.carePlanId);

  const extraPagesInr = safeExtraPages * EXTRA_PAGE_PRICE_INR;
  const addonsInr = selectedAddons.reduce((sum, a) => sum + a.priceInr, 0);
  const preRushSubtotalInr = pkg.offerPriceInr + extraPagesInr + addonsInr;
  const rushFeeInr = input.timeline === "accelerated" ? Math.round(preRushSubtotalInr * 0.25) : 0;

  const subtotalInr = preRushSubtotalInr + rushFeeInr;
  const regularSubtotalInr = pkg.regularPriceInr + extraPagesInr + addonsInr + rushFeeInr;
  const promoSavingsInr = Math.max(0, regularSubtotalInr - subtotalInr);

  const gstAmountInr = input.includeGst ? Math.round(subtotalInr * GST_RATE) : 0;
  const totalInr = subtotalInr + gstAmountInr;

  // Exact 50% / 30% / 20% milestone split matching Cynbit's commercial terms
  const m1 = Math.round(totalInr * 0.5);
  const m2 = Math.round(totalInr * 0.3);
  const m3 = totalInr - m1 - m2; // Ensures exact sum with zero rounding drift

  const addedWeeks = (selectedAddons.reduce((sum, a) => sum + a.addedDays, 0) + safeExtraPages * 0.75) / 5;
  const rawWeeks = pkg.baseWeeks + addedWeeks;
  const estimatedWeeks = Number(
    (input.timeline === "accelerated" ? Math.max(1, rawWeeks * 0.7) : rawWeeks).toFixed(1)
  );

  const stackSet = new Set<string>(pkg.stack);
  if (selectedAddons.some((a) => a.id === "rag-assistant")) {
    stackSet.add("pgvector");
    stackSet.add("Gemini / OpenAI API");
  }
  if (selectedAddons.some((a) => a.id === "payment-gateway")) {
    stackSet.add("Razorpay / Cashfree");
  }
  if (selectedAddons.some((a) => a.id === "security-a11y-pack")) {
    stackSet.add("CSP / HSTS Headers");
  }

  const w1 = Math.max(0.5, Number((estimatedWeeks * 0.2).toFixed(1)));
  const w2 = Math.max(0.5, Number((estimatedWeeks * 0.25).toFixed(1)));
  const w3 = Math.max(0.5, Number((estimatedWeeks * 0.4).toFixed(1)));
  const w4 = Math.max(0.5, Number((estimatedWeeks - w1 - w2 - w3).toFixed(1)));

  const deliveryPhases: DeliveryPhase[] = [
    {
      phase: "01",
      title: "Discovery & Architecture",
      weeks: `${w1} wk`,
      deliverable: "Signed scope, data model, wireframes & repo setup",
    },
    {
      phase: "02",
      title: "Design & Core Build",
      weeks: `${w2} wk`,
      deliverable: "Interactive UI system, design approval (30% milestone)",
    },
    {
      phase: "03",
      title: "Engineering & Integrations",
      weeks: `${w3} wk`,
      deliverable: "APIs, automations, CMS/payments & accessibility checks",
    },
    {
      phase: "04",
      title: "QA, Launch & Warranty",
      weeks: `${w4} wk`,
      deliverable: "Security headers, Core Web Vitals & live deployment",
    },
  ];

  return {
    packageId: pkg.id,
    packageName: pkg.name,
    track: pkg.track,
    isStartingAt: Boolean(pkg.isStartingAt),
    isVerifiedCynbitPrice: pkg.isVerifiedCynbitPrice,
    baseOfferInr: pkg.offerPriceInr,
    baseRegularInr: pkg.regularPriceInr,
    extraPages: safeExtraPages,
    extraPagesInr,
    addons: selectedAddons.map((a) => ({ id: a.id, name: a.name, priceInr: a.priceInr })),
    addonsInr,
    timeline: input.timeline,
    rushFeeInr,
    subtotalInr,
    regularSubtotalInr,
    promoSavingsInr,
    gstIncluded: input.includeGst,
    gstAmountInr,
    totalInr,
    carePlanId: carePlan.id,
    carePlanName: carePlan.name,
    recurringMonthlyInr: carePlan.monthlyInr,
    estimatedWeeks,
    milestones: [
      {
        percent: 50,
        label: "Project Confirmation",
        description: "Reserves sprint slot & kicks off architecture",
        amountInr: m1,
      },
      {
        percent: 30,
        label: "Design & Core Milestone",
        description: "Upon UI/prototype sign-off & core build review",
        amountInr: m2,
      },
      {
        percent: 20,
        label: "Final Deployment",
        description: "Before production launch, DNS cutover & handover",
        amountInr: m3,
      },
    ],
    recommendedStack: Array.from(stackSet),
    deliveryPhases,
    currency: input.currency,
    exchangeRate: USD_EXCHANGE_RATE,
  };
}

export function calculateAutomationROI(input: RoiInput): RoiResult {
  const team = Math.max(1, Math.min(200, input.teamSize));
  const weeklyHours = Math.max(1, Math.min(60, input.weeklyManualHoursPerPerson));
  const hourly = Math.max(100, Math.min(25000, input.hourlyCostInr));
  const capture = Math.max(0.1, Math.min(0.9, input.automationCaptureRate));
  const investment = Math.max(0, input.projectInvestmentInr);
  const monthlyCare = Math.max(0, input.monthlyCareInr);

  const monthlyHoursSaved = Math.round(team * weeklyHours * 4.33 * capture);
  const monthlyCostSavedInr = Math.round(monthlyHoursSaved * hourly);
  const annualCostSavedInr = monthlyCostSavedInr * 12;
  const annualTotalCost = investment + monthlyCare * 12;
  const annualNetSavingsInr = annualCostSavedInr - annualTotalCost;

  const netMonthlyGain = monthlyCostSavedInr - monthlyCare;
  const paybackMonths =
    investment === 0
      ? 0
      : netMonthlyGain > 0
        ? Number((investment / netMonthlyGain).toFixed(1))
        : null;

  const roiPercent =
    annualTotalCost > 0 ? Math.round((annualNetSavingsInr / annualTotalCost) * 100) : 0;

  const timeline: RoiProjectionPoint[] = Array.from({ length: 12 }, (_, idx) => {
    const month = idx + 1;
    const cumulativeSavingsInr = monthlyCostSavedInr * month;
    const cumulativeCostInr = investment + monthlyCare * month;
    return {
      month,
      label: `M${month}`,
      cumulativeSavingsInr,
      cumulativeCostInr,
      netInr: cumulativeSavingsInr - cumulativeCostInr,
    };
  });

  return {
    monthlyHoursSaved,
    monthlyCostSavedInr,
    annualCostSavedInr,
    annualNetSavingsInr,
    paybackMonths,
    roiPercent,
    timeline,
  };
}

export function recommendPackage(answers: RecommenderAnswers): RecommendationResult {
  const timeline: TimelineMode = answers.urgency === "soon" ? "accelerated" : "standard";

  if (answers.goal === "automation") {
    return {
      track: "ai",
      packageId: answers.stage === "scale" ? "ai-voice-suite" : answers.stage === "growing" ? "ai-doc-pipeline" : "ai-lead-agent",
      suggestedAddonIds: ["whatsapp-automation", "crm-webhook-sync"],
      timeline,
      reason: "Targets repetitive ops work directly with RAG agents, automated follow-ups, and CRM sync.",
    };
  }

  if (answers.goal === "platform") {
    return {
      track: "saas",
      packageId: answers.stage === "scale" ? "enterprise-saas" : "custom-web-app",
      suggestedAddonIds: ["payment-gateway", "security-a11y-pack"],
      timeline,
      reason: "Full-stack custom architecture built for auth, dashboards, APIs, and long-term scale.",
    };
  }

  if (answers.goal === "leads") {
    return {
      track: answers.stage === "early" ? "web" : "growth",
      packageId: answers.stage === "early" ? "business-website" : "growth-cro-engine",
      suggestedAddonIds: ["whatsapp-automation", "crm-webhook-sync", "security-a11y-pack"],
      timeline,
      reason: "Combines structured lead capture, analytics attribution, and instant WhatsApp routing.",
    };
  }

  // goal === "presence"
  if (answers.stage === "early") {
    return {
      track: "web",
      packageId: "launch-website",
      suggestedAddonIds: ["security-a11y-pack"],
      timeline,
      reason: "Fastest Launch Offer path (₹4,999) to ship a credible, mobile-first web presence.",
    };
  }

  return {
    track: "web",
    packageId: answers.stage === "scale" ? "business-pro" : "business-website",
    suggestedAddonIds: ["cms-integration", "security-a11y-pack"],
    timeline,
    reason: "Balances brand polish, SEO/CMS flexibility, and transparent Launch Offer pricing.",
  };
}
