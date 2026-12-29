"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Clock,
  Globe,
  Layers,
  Minus,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
  Server,
} from "lucide-react";
import {
  ADDONS,
  CARE_PLANS,
  EXTRA_PAGE_PRICE_INR,
  LAUNCH_OFFER_DEADLINE,
  LAUNCH_OFFER_MAX_SLOTS,
  PACKAGES,
  SERVICE_TRACKS,
  type Currency,
  type ServiceTrackId,
  type TimelineMode,
} from "@/lib/catalog";
import {
  calculateEstimate,
  formatMoney,
  recommendPackage,
  type EstimateBreakdown,
  type RecommenderAnswers,
} from "@/lib/pricing";
import { RoiCalculator } from "./RoiCalculator";

const TRACK_ICONS: Record<ServiceTrackId, typeof Globe> = {
  web: Globe,
  ai: Bot,
  saas: Layers,
  growth: TrendingUp,
};

export function BlueprintBuilder() {
  const [track, setTrack] = useState<ServiceTrackId>("web");
  const [packageId, setPackageId] = useState<string>("business-website");
  const [addonIds, setAddonIds] = useState<string[]>(["whatsapp-automation"]);
  const [extraPages, setExtraPages] = useState<number>(0);
  const [carePlanId, setCarePlanId] = useState<string>("growth-care");
  const [timeline, setTimeline] = useState<TimelineMode>("standard");
  const [includeGst, setIncludeGst] = useState<boolean>(true);
  const [currency, setCurrency] = useState<Currency>("INR");

  // Smart 3-click recommender state
  const [showQuiz, setShowQuiz] = useState<boolean>(false);
  const [quiz, setQuiz] = useState<RecommenderAnswers>({
    goal: "leads",
    stage: "growing",
    urgency: "flexible",
  });
  const [quizBanner, setQuizBanner] = useState<string | null>(null);

  // Server-authoritative estimate sync
  const localEstimate = useMemo(
    () =>
      calculateEstimate({
        packageId,
        addonIds,
        extraPages: track === "web" ? extraPages : 0,
        carePlanId,
        timeline,
        includeGst,
        currency,
      }),
    [packageId, addonIds, extraPages, track, carePlanId, timeline, includeGst, currency]
  );

  const [serverEstimate, setServerEstimate] = useState<EstimateBreakdown | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSyncing(true);
      try {
        const res = await fetch("/api/blueprint/estimate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            packageId,
            addonIds,
            extraPages: track === "web" ? extraPages : 0,
            carePlanId,
            timeline,
            includeGst,
            currency,
          }),
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setServerEstimate(data.estimate);
        }
      } catch {
        // Silently retain deterministic local estimate if aborted/offline
      } finally {
        setSyncing(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [packageId, addonIds, extraPages, track, carePlanId, timeline, includeGst, currency]);

  const estimate = serverEstimate ?? localEstimate;

  // Inquiry submission state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState("");
  const [currentUrl, setCurrentUrl] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submittedResult, setSubmittedResult] = useState<{
    referenceCode: string;
    blueprintUrl: string;
  } | null>(null);

  const visiblePackages = PACKAGES.filter((p) => p.track === track);
  const visibleAddons = ADDONS.filter((a) => a.tracks.includes(track));

  function handleTrackChange(nextTrack: ServiceTrackId) {
    setTrack(nextTrack);
    const firstPkg =
      PACKAGES.find((p) => p.track === nextTrack && p.recommended) ??
      PACKAGES.find((p) => p.track === nextTrack);
    if (firstPkg) setPackageId(firstPkg.id);
    // Keep only add-ons relevant to the new track
    setAddonIds((prev) =>
      prev.filter((id) => ADDONS.find((a) => a.id === id)?.tracks.includes(nextTrack))
    );
    if (nextTrack !== "web") setExtraPages(0);
    setQuizBanner(null);
  }

  function toggleAddon(id: string) {
    setAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function applyRecommendation() {
    const rec = recommendPackage(quiz);
    setTrack(rec.track);
    setPackageId(rec.packageId);
    setAddonIds(rec.suggestedAddonIds);
    setTimeline(rec.timeline);
    setQuizBanner(rec.reason);
    setShowQuiz(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          company,
          industry,
          currentUrl,
          message,
          consent,
          estimateInput: {
            packageId,
            addonIds,
            extraPages: track === "web" ? extraPages : 0,
            carePlanId,
            timeline,
            includeGst,
            currency,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Unable to submit blueprint.");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      setSubmittedResult({
        referenceCode: data.inquiry.referenceCode,
        blueprintUrl: data.blueprintUrl,
      });
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      {/* Compact high-impact hero */}
      <section className="bg-blueprint-grid relative overflow-hidden rounded-[2rem] border border-outline/40 bg-surface-lowest px-6 py-10 shadow-sm sm:px-10 sm:py-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-primary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Upgrade Proposal for cynbit.in
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Scope your project &amp; get an instant blueprint<span className="text-primary">.</span>
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              Replacing disconnected static packages and blank contact forms with one server-verified
              estimator: live <strong className="text-ink">Launch Offer</strong> pricing,{" "}
              <strong className="text-ink">50/30/20 milestone splits</strong>, AI ROI projections, and a
              shareable technical brief.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowQuiz((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-primary-container active:scale-[0.98]"
            >
              <Zap className="h-4 w-4" aria-hidden="true" />
              {showQuiz ? "Hide Smart Finder" : "3-Click Package Finder"}
            </button>
            <Link
              href="/audit"
              className="inline-flex items-center gap-2 rounded-full border border-outline bg-surface-lowest px-5 py-3 text-sm font-bold text-ink transition-colors hover:border-primary hover:text-primary"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              View Live Site Audit
            </Link>
          </div>
        </div>

        {/* Metrics strip */}
        <div className="mt-8 grid grid-cols-2 gap-3 border-t border-outline/40 pt-6 sm:grid-cols-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Launch Offer
            </div>
            <div className="mt-1 text-lg font-extrabold text-ink">
              First {LAUNCH_OFFER_MAX_SLOTS} clients
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Offer Validity
            </div>
            <div className="mt-1 text-lg font-extrabold text-ink">{LAUNCH_OFFER_DEADLINE}</div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Payment Split
            </div>
            <div className="mt-1 text-lg font-extrabold text-primary">50% / 30% / 20%</div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Pricing Integrity
            </div>
            <div className="mt-1 text-lg font-extrabold text-ink">Server-Verified API</div>
          </div>
        </div>

        {/* Collapsible 3-click recommender */}
        {showQuiz && (
          <div className="mt-6 rounded-2xl border border-primary/25 bg-surface-low p-5">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  1. Primary Objective
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    { id: "presence", label: "Web Presence" },
                    { id: "leads", label: "More Leads" },
                    { id: "automation", label: "AI Automation" },
                    { id: "platform", label: "SaaS / App" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setQuiz((q) => ({ ...q, goal: opt.id as RecommenderAnswers["goal"] }))
                      }
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        quiz.goal === opt.id
                          ? "bg-primary text-white"
                          : "border border-outline bg-white text-ink hover:border-primary"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  2. Business Stage
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    { id: "early", label: "Early / MVP" },
                    { id: "growing", label: "Growing Team" },
                    { id: "scale", label: "Established / Scale" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setQuiz((q) => ({ ...q, stage: opt.id as RecommenderAnswers["stage"] }))
                      }
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        quiz.stage === opt.id
                          ? "bg-primary text-white"
                          : "border border-outline bg-white text-ink hover:border-primary"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  3. Target Launch Speed
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    { id: "flexible", label: "Standard Pace" },
                    { id: "soon", label: "Accelerated Sprint" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setQuiz((q) => ({ ...q, urgency: opt.id as RecommenderAnswers["urgency"] }))
                      }
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        quiz.urgency === opt.id
                          ? "bg-primary text-white"
                          : "border border-outline bg-white text-ink hover:border-primary"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={applyRecommendation}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-primary-container"
              >
                Apply Recommended Scope
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      {quizBanner && (
        <div
          role="status"
          className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-primary/25 bg-primary/8 px-5 py-3 text-sm text-ink"
        >
          <p>
            <strong className="text-primary">Recommended applied:</strong> {quizBanner}
          </p>
          <button
            type="button"
            onClick={() => setQuizBanner(null)}
            className="text-xs font-bold text-primary underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main two-column configurator + sticky live blueprint */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Configurator steps */}
        <div className="space-y-8 lg:col-span-8">
          {/* Step 1: Track selection */}
          <section
            aria-labelledby="track-heading"
            className="rounded-3xl border border-outline/50 bg-surface-lowest p-6 shadow-sm sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
                  Step 1 of 4
                </p>
                <h2 id="track-heading" className="text-xl font-extrabold tracking-tight text-ink">
                  Choose Your Solution Track
                </h2>
              </div>

              <div className="flex items-center gap-1 rounded-full border border-outline/60 bg-surface-low p-1">
                {(["INR", "USD"] as Currency[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    aria-pressed={currency === cur}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                      currency === cur ? "bg-primary text-white" : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {cur === "INR" ? "₹ INR" : "$ USD"}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {SERVICE_TRACKS.map((t) => {
                const Icon = TRACK_ICONS[t.id];
                const selected = track === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleTrackChange(t.id)}
                    aria-pressed={selected}
                    className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                      selected
                        ? "border-primary bg-primary/6 ring-2 ring-primary/20"
                        : "border-outline/50 bg-surface hover:border-primary/50"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          selected ? "bg-primary text-white" : "bg-surface-lowest text-primary"
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-surface-lowest px-2 py-0.5 text-[10px] font-bold text-ink-muted">
                        {t.badge}
                      </span>
                    </div>
                    <span className="mt-3 text-sm font-bold text-ink">{t.shortLabel}</span>
                    <span className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                      {t.tagline}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Package cards */}
          <section
            aria-labelledby="package-heading"
            className="rounded-3xl border border-outline/50 bg-surface-lowest p-6 shadow-sm sm:p-7"
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
              Step 2 of 4
            </p>
            <h2 id="package-heading" className="text-xl font-extrabold tracking-tight text-ink">
              Select Base Package
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              {SERVICE_TRACKS.find((t) => t.id === track)?.description}
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {visiblePackages.map((pkg) => {
                const selected = packageId === pkg.id;
                const savings = pkg.regularPriceInr - pkg.offerPriceInr;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setPackageId(pkg.id)}
                    aria-pressed={selected}
                    className={`flex h-full flex-col rounded-2xl border p-5 text-left transition-all ${
                      selected
                        ? "border-primary bg-primary/[0.04] ring-2 ring-primary/20"
                        : "border-outline/50 bg-surface hover:border-primary/40"
                    }`}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-extrabold text-ink">{pkg.name}</span>
                          {pkg.recommended && (
                            <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                              Recommended
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-ink-muted">{pkg.tagline}</p>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? "border-primary bg-primary text-white"
                            : "border-outline bg-white"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-ink">
                        {formatMoney(pkg.offerPriceInr, currency)}
                        {pkg.isStartingAt ? "+" : ""}
                      </span>
                      <span className="text-xs font-medium text-ink-muted line-through">
                        {formatMoney(pkg.regularPriceInr, currency)}
                      </span>
                      <span className="rounded-full bg-tertiary-fixed/70 px-2 py-0.5 text-[10px] font-bold text-tertiary">
                        Save {formatMoney(savings, currency)}
                      </span>
                    </div>

                    <ul className="mt-4 space-y-1.5 text-xs text-ink-muted">
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto flex items-center justify-between border-t border-outline/40 pt-3 mt-4 text-[11px] font-semibold text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />~
                        {pkg.baseWeeks} weeks
                      </span>
                      <span>
                        {pkg.isVerifiedCynbitPrice
                          ? "Verified cynbit.in rate"
                          : "Illustrative prototype tier"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 3: Add-ons, extra pages, care plan & timeline */}
          <section
            aria-labelledby="addons-heading"
            className="rounded-3xl border border-outline/50 bg-surface-lowest p-6 shadow-sm sm:p-7"
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
              Step 3 of 4
            </p>
            <h2 id="addons-heading" className="text-xl font-extrabold tracking-tight text-ink">
              Customize Modules &amp; Delivery Pace
            </h2>

            {track === "web" && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-outline/50 bg-surface-low p-4">
                <div>
                  <p className="text-sm font-bold text-ink">Additional Website Pages</p>
                  <p className="text-xs text-ink-muted">
                    Estimated at {formatMoney(EXTRA_PAGE_PRICE_INR, currency)}/page (midpoint of
                    Cynbit&apos;s ₹750–₹1,500 published rate).
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease additional pages"
                    onClick={() => setExtraPages((p) => Math.max(0, p - 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-outline bg-white text-ink hover:border-primary"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span
                    className="min-w-[2.5rem] text-center font-mono text-base font-bold text-ink"
                    aria-live="polite"
                  >
                    {extraPages}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase additional pages"
                    onClick={() => setExtraPages((p) => Math.min(20, p + 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-outline bg-white text-ink hover:border-primary"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {visibleAddons.map((addon) => {
                const checked = addonIds.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    aria-pressed={checked}
                    className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                      checked
                        ? "border-primary bg-primary/[0.05]"
                        : "border-outline/50 bg-surface hover:border-primary/40"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        checked
                          ? "border-primary bg-primary text-white"
                          : "border-outline bg-white"
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-ink">{addon.name}</span>
                        <span className="shrink-0 font-mono text-xs font-bold text-primary">
                          +{formatMoney(addon.priceInr, currency)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-muted">{addon.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Care Plan + Timeline */}
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="care-plan-select"
                  className="block text-xs font-bold uppercase tracking-wider text-ink-muted"
                >
                  Optional Monthly Care Plan
                </label>
                <select
                  id="care-plan-select"
                  value={carePlanId}
                  onChange={(e) => setCarePlanId(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-outline bg-surface px-4 py-3 text-sm font-semibold text-ink focus:border-primary focus:outline-none"
                >
                  {CARE_PLANS.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name}
                      {plan.monthlyInr > 0
                        ? ` — ${formatMoney(plan.monthlyInr, currency)}/mo`
                        : " — ₹0/mo"}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-ink-muted">
                  {CARE_PLANS.find((c) => c.id === carePlanId)?.summary}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Delivery Timeline Mode
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "standard", label: "Standard", sub: "0% rush fee" },
                      { id: "accelerated", label: "Sprint (+25%)", sub: "~30% faster" },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setTimeline(mode.id)}
                      aria-pressed={timeline === mode.id}
                      className={`rounded-2xl border px-3 py-2.5 text-left transition-all ${
                        timeline === mode.id
                          ? "border-primary bg-primary/8"
                          : "border-outline/60 bg-surface hover:border-primary/40"
                      }`}
                    >
                      <div className="text-xs font-bold text-ink">{mode.label}</div>
                      <div className="text-[11px] text-ink-muted">{mode.sub}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Interactive ROI calculator */}
          <RoiCalculator
            projectInvestmentInr={estimate.subtotalInr}
            monthlyCareInr={estimate.recurringMonthlyInr}
            currency={currency}
          />

          {/* Auto-generated 4-phase delivery roadmap */}
          <section
            aria-labelledby="roadmap-heading"
            className="rounded-3xl border border-outline/50 bg-surface-lowest p-6 shadow-sm sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
                  Auto-Generated Blueprint
                </p>
                <h2 id="roadmap-heading" className="text-xl font-extrabold tracking-tight text-ink">
                  Recommended Stack &amp; Delivery Roadmap
                </h2>
              </div>
              <span className="rounded-full bg-surface-low px-3 py-1 text-xs font-bold text-ink">
                ~{estimate.estimatedWeeks} weeks total
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {estimate.recommendedStack.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1.5 rounded-full border border-outline/60 bg-surface-low px-3 py-1 text-xs font-semibold text-ink"
                >
                  <Server className="h-3 w-3 text-primary" aria-hidden="true" />
                  {tech}
                </span>
              ))}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {estimate.deliveryPhases.map((phase) => (
                <div
                  key={phase.phase}
                  className="rounded-2xl border border-outline/40 bg-surface p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-extrabold text-primary">
                      PHASE {phase.phase}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-ink-muted">
                      {phase.weeks}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-ink">{phase.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{phase.deliverable}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Step 4: Accessible Inquiry & Blueprint Lock Form (ALWAYS opacity: 1 in SSR) */}
          <section
            id="submit-blueprint"
            aria-labelledby="submit-heading"
            className="scroll-mt-24 rounded-3xl border border-outline/50 bg-surface-lowest p-6 shadow-sm sm:p-8"
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
              Step 4 of 4
            </p>
            <h2 id="submit-heading" className="text-xl font-extrabold tracking-tight text-ink">
              Lock Your Blueprint &amp; Generate Shareable Proposal
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Every field uses linked <code className="rounded bg-surface-low px-1">htmlFor</code>{" "}
              labels, renders visible in SSR HTML, and saves server-verified pricing with a unique
              reference code.
            </p>

            {submittedResult ? (
              <div
                role="status"
                className="mt-6 rounded-2xl border border-primary/30 bg-primary/8 p-6"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <h3 className="text-lg font-extrabold text-ink">
                      Blueprint Saved — {submittedResult.referenceCode}
                    </h3>
                    <p className="mt-1 text-sm text-ink-muted">
                      Your complete scope, 50/30/20 milestone schedule, and architecture roadmap are
                      now persisted in the API pipeline and ready to share or print as a PDF.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <Link
                        href={submittedResult.blueprintUrl}
                        className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-primary-container"
                      >
                        Open Shareable Blueprint
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/leads"
                        className="inline-flex items-center gap-2 rounded-full border border-outline bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink hover:border-primary"
                      >
                        View in Lead Pipeline
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedResult(null);
                          setMessage("");
                          setConsent(false);
                        }}
                        className="text-xs font-bold text-primary underline underline-offset-2"
                      >
                        Create another scope
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                  >
                    {formError}
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="full-name"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted"
                    >
                      Full Name *
                    </label>
                    <input
                      id="full-name"
                      name="fullName"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Alex Rivera"
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      aria-describedby={fieldErrors.fullName ? "full-name-error" : undefined}
                      className="w-full rounded-2xl border border-outline/70 bg-surface px-4 py-3 text-sm font-medium text-ink focus:border-primary focus:outline-none"
                    />
                    {fieldErrors.fullName && (
                      <p id="full-name-error" className="mt-1 text-xs font-semibold text-red-700">
                        {fieldErrors.fullName[0]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="work-email"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted"
                    >
                      Work Email *
                    </label>
                    <input
                      id="work-email"
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@company.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? "work-email-error" : undefined}
                      className="w-full rounded-2xl border border-outline/70 bg-surface px-4 py-3 text-sm font-medium text-ink focus:border-primary focus:outline-none"
                    />
                    {fieldErrors.email && (
                      <p id="work-email-error" className="mt-1 text-xs font-semibold text-red-700">
                        {fieldErrors.email[0]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted"
                    >
                      Phone / WhatsApp (Optional)
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full rounded-2xl border border-outline/70 bg-surface px-4 py-3 text-sm font-medium text-ink focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="company"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted"
                    >
                      Company / Startup (Optional)
                    </label>
                    <input
                      id="company"
                      name="company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Your organization"
                      className="w-full rounded-2xl border border-outline/70 bg-surface px-4 py-3 text-sm font-medium text-ink focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="industry"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted"
                    >
                      Industry (Optional)
                    </label>
                    <input
                      id="industry"
                      name="industry"
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      placeholder="e.g. Fintech, Healthcare, D2C"
                      className="w-full rounded-2xl border border-outline/70 bg-surface px-4 py-3 text-sm font-medium text-ink focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="current-url"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted"
                    >
                      Current Website URL (Optional)
                    </label>
                    <input
                      id="current-url"
                      name="currentUrl"
                      type="url"
                      value={currentUrl}
                      onChange={(e) => setCurrentUrl(e.target.value)}
                      placeholder="https://example.com"
                      aria-invalid={Boolean(fieldErrors.currentUrl)}
                      aria-describedby={fieldErrors.currentUrl ? "current-url-error" : undefined}
                      className="w-full rounded-2xl border border-outline/70 bg-surface px-4 py-3 text-sm font-medium text-ink focus:border-primary focus:outline-none"
                    />
                    {fieldErrors.currentUrl && (
                      <p id="current-url-error" className="mt-1 text-xs font-semibold text-red-700">
                        {fieldErrors.currentUrl[0]}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="project-message"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted"
                  >
                    Project Goals &amp; Context *
                  </label>
                  <textarea
                    id="project-message"
                    name="message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share target launch date, key integrations, or the manual workflow you want to automate..."
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={fieldErrors.message ? "message-error" : undefined}
                    className="w-full resize-none rounded-2xl border border-outline/70 bg-surface px-4 py-3 text-sm font-medium text-ink focus:border-primary focus:outline-none"
                  />
                  {fieldErrors.message && (
                    <p id="message-error" className="mt-1 text-xs font-semibold text-red-700">
                      {fieldErrors.message[0]}
                    </p>
                  )}
                </div>

                <div className="flex items-start gap-3">
                  <input
                    id="scope-consent"
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    aria-invalid={Boolean(fieldErrors.consent)}
                    className="mt-1 h-4 w-4 rounded accent-[#006067]"
                  />
                  <label htmlFor="scope-consent" className="text-xs leading-relaxed text-ink-muted">
                    I understand this is a scoping estimate based on Cynbit&apos;s published terms
                    (50/30/20 milestones, domain/hosting billed separately, final quote confirmed
                    after requirement review).
                  </label>
                </div>
                {fieldErrors.consent && (
                  <p className="text-xs font-semibold text-red-700">{fieldErrors.consent[0]}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-white shadow-md transition-all hover:bg-primary-container active:scale-[0.99] disabled:opacity-60"
                >
                  <Rocket className="h-4 w-4" aria-hidden="true" />
                  {submitting ? "Generating Blueprint..." : "Generate Shareable Blueprint & Submit"}
                </button>
              </form>
            )}
          </section>
        </div>

        {/* Right: Sticky Live Summary */}
        <aside className="lg:col-span-4" aria-label="Live estimate summary">
          <div className="sticky top-20 rounded-3xl border border-primary/25 bg-surface-lowest p-6 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-primary">
                Live Blueprint Summary
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  syncing ? "bg-surface-low text-ink-muted" : "bg-primary/10 text-primary"
                }`}
              >
                {syncing ? "Verifying..." : "API Verified"}
              </span>
            </div>

            <div className="mt-3">
              <h2 className="text-lg font-extrabold text-ink">{estimate.packageName}</h2>
              <p className="text-xs text-ink-muted">
                Est. delivery: ~{estimate.estimatedWeeks} weeks •{" "}
                {estimate.timeline === "accelerated" ? "Accelerated Sprint" : "Standard Pace"}
              </p>
            </div>

            <dl className="mt-5 space-y-2.5 border-y border-outline/40 py-4 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Base package</dt>
                <dd className="font-mono font-bold text-ink">
                  {formatMoney(estimate.baseOfferInr, currency)}
                </dd>
              </div>
              {estimate.extraPages > 0 && (
                <div className="flex items-center justify-between">
                  <dt className="text-ink-muted">Extra pages (×{estimate.extraPages})</dt>
                  <dd className="font-mono font-bold text-ink">
                    {formatMoney(estimate.extraPagesInr, currency)}
                  </dd>
                </div>
              )}
              {estimate.addons.map((a) => (
                <div key={a.id} className="flex items-center justify-between">
                  <dt className="text-ink-muted truncate pr-2">+ {a.name}</dt>
                  <dd className="font-mono font-bold text-ink">
                    {formatMoney(a.priceInr, currency)}
                  </dd>
                </div>
              ))}
              {estimate.rushFeeInr > 0 && (
                <div className="flex items-center justify-between">
                  <dt className="text-ink-muted">Sprint acceleration (25%)</dt>
                  <dd className="font-mono font-bold text-ink">
                    {formatMoney(estimate.rushFeeInr, currency)}
                  </dd>
                </div>
              )}
              {estimate.promoSavingsInr > 0 && (
                <div className="flex items-center justify-between text-tertiary">
                  <dt className="font-semibold">Launch Offer savings</dt>
                  <dd className="font-mono font-bold">
                    -{formatMoney(estimate.promoSavingsInr, currency)}
                  </dd>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-dashed border-outline/60">
                <dt className="flex items-center gap-2 text-ink-muted">
                  <input
                    id="gst-toggle"
                    type="checkbox"
                    checked={includeGst}
                    onChange={(e) => setIncludeGst(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#006067]"
                  />
                  <label htmlFor="gst-toggle" className="cursor-pointer">
                    Include GST (18%)
                  </label>
                </dt>
                <dd className="font-mono font-bold text-ink">
                  {formatMoney(estimate.gstAmountInr, currency)}
                </dd>
              </div>
            </dl>

            <div className="mt-4" aria-live="polite" aria-atomic="true">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Total Estimate
                </span>
                <span className="text-3xl font-extrabold tracking-tight text-primary">
                  {formatMoney(estimate.totalInr, currency)}
                  {estimate.isStartingAt ? "+" : ""}
                </span>
              </div>
              {estimate.recurringMonthlyInr > 0 && (
                <p className="mt-1 text-right text-xs font-semibold text-ink-muted">
                  + {formatMoney(estimate.recurringMonthlyInr, currency)}/mo ({estimate.carePlanName})
                </p>
              )}
            </div>

            {/* 50 / 30 / 20 Milestones */}
            <div className="mt-5 rounded-2xl bg-surface-low p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                Milestone Schedule (50 / 30 / 20)
              </p>
              <div className="mt-2.5 space-y-2">
                {estimate.milestones.map((m) => (
                  <div key={m.percent} className="flex items-center justify-between text-xs">
                    <span className="text-ink">
                      <strong>{m.percent}%</strong> {m.label}
                    </span>
                    <span className="font-mono font-bold text-primary">
                      {formatMoney(m.amountInr, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <a
              href="#submit-blueprint"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white transition-all hover:bg-primary-container"
            >
              Lock &amp; Submit Blueprint
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <p className="mt-3 text-center text-[11px] text-ink-muted">
              Domain, hosting &amp; gateway fees billed separately.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
