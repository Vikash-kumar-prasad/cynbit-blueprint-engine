import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, Mail, Building2, Server } from "lucide-react";
import { getInquiryById } from "@/lib/store";
import { formatMoney } from "@/lib/pricing";
import { PrintActions } from "@/components/PrintButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const record = getInquiryById(id);
  if (!record) {
    return { title: "Blueprint Not Found" };
  }
  return {
    title: `Blueprint ${record.referenceCode}`,
    description: `Scoped ${record.estimate.packageName} proposal for ${record.company || record.fullName}.`,
  };
}

export default async function BlueprintDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const record = getInquiryById(id);

  if (!record) {
    notFound();
  }

  const { estimate } = record;
  const cur = estimate.currency;

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/leads"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Pipeline
        </Link>
        <PrintActions referenceCode={record.referenceCode} />
      </div>

      <article className="print-card overflow-hidden rounded-[2rem] border border-outline/50 bg-surface-lowest shadow-sm">
        <div className="bg-primary px-6 py-8 text-white sm:px-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary-fixed">
                Cynbit Technologies • Project Blueprint
              </p>
              <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                {estimate.packageName}
              </h1>
              <p className="mt-1 text-sm text-white/85">
                Prepared for {record.company || record.fullName}
              </p>
            </div>
            <div className="rounded-2xl bg-white/12 px-4 py-2.5 text-right backdrop-blur-sm">
              <div className="text-[10px] font-bold uppercase tracking-wider text-primary-fixed">
                Reference ID
              </div>
              <div className="font-mono text-base font-extrabold">{record.referenceCode}</div>
            </div>
          </div>
        </div>

        <div className="space-y-8 p-6 sm:p-10">
          {/* Client meta */}
          <div className="grid gap-4 rounded-2xl bg-surface-low p-5 sm:grid-cols-3 text-xs">
            <div className="flex items-start gap-2.5">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <div className="font-bold uppercase tracking-wider text-ink-muted">Client</div>
                <div className="mt-0.5 font-semibold text-ink">{record.fullName}</div>
                {record.company && <div className="text-ink-muted">{record.company}</div>}
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <div className="font-bold uppercase tracking-wider text-ink-muted">Contact</div>
                <div className="mt-0.5 font-semibold text-ink">{record.email}</div>
                {record.phone && <div className="text-ink-muted">{record.phone}</div>}
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <div className="font-bold uppercase tracking-wider text-ink-muted">Timeline</div>
                <div className="mt-0.5 font-semibold text-ink">
                  ~{estimate.estimatedWeeks} weeks ({estimate.timeline})
                </div>
                <div className="text-ink-muted">
                  Created {new Date(record.createdAt).toLocaleDateString("en-IN")}
                </div>
              </div>
            </div>
          </div>

          {/* Scope notes */}
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-muted">
              Project Context
            </h2>
            <p className="mt-2 rounded-2xl border border-outline/40 bg-surface p-4 text-sm leading-relaxed text-ink">
              {record.message}
            </p>
          </div>

          {/* Pricing breakdown */}
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-muted">
              Commercial Estimate (Server-Verified)
            </h2>
            <div className="mt-3 overflow-hidden rounded-2xl border border-outline/50">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-outline/30">
                  <tr>
                    <td className="px-5 py-3 font-semibold text-ink">
                      {estimate.packageName} (Base Package)
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-ink">
                      {formatMoney(estimate.baseOfferInr, cur)}
                    </td>
                  </tr>
                  {estimate.extraPages > 0 && (
                    <tr>
                      <td className="px-5 py-3 text-ink-muted">
                        Additional website pages (×{estimate.extraPages})
                      </td>
                      <td className="px-5 py-3 text-right font-mono font-semibold text-ink">
                        {formatMoney(estimate.extraPagesInr, cur)}
                      </td>
                    </tr>
                  )}
                  {estimate.addons.map((a) => (
                    <tr key={a.id}>
                      <td className="px-5 py-3 text-ink-muted">+ {a.name}</td>
                      <td className="px-5 py-3 text-right font-mono font-semibold text-ink">
                        {formatMoney(a.priceInr, cur)}
                      </td>
                    </tr>
                  ))}
                  {estimate.rushFeeInr > 0 && (
                    <tr>
                      <td className="px-5 py-3 text-ink-muted">Accelerated Sprint (+25%)</td>
                      <td className="px-5 py-3 text-right font-mono font-semibold text-ink">
                        {formatMoney(estimate.rushFeeInr, cur)}
                      </td>
                    </tr>
                  )}
                  {estimate.gstIncluded && (
                    <tr>
                      <td className="px-5 py-3 text-ink-muted">GST (18%)</td>
                      <td className="px-5 py-3 text-right font-mono font-semibold text-ink">
                        {formatMoney(estimate.gstAmountInr, cur)}
                      </td>
                    </tr>
                  )}
                  <tr className="bg-surface-low">
                    <td className="px-5 py-4 text-base font-extrabold text-ink">Total Estimate</td>
                    <td className="px-5 py-4 text-right font-mono text-xl font-extrabold text-primary">
                      {formatMoney(estimate.totalInr, cur)}
                      {estimate.isStartingAt ? "+" : ""}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            {estimate.promoSavingsInr > 0 && (
              <p className="mt-2 text-xs font-semibold text-tertiary">
                Includes {formatMoney(estimate.promoSavingsInr, cur)} Introductory Launch Offer savings.
              </p>
            )}
            {estimate.recurringMonthlyInr > 0 && (
              <p className="mt-1 text-xs text-ink-muted">
                Optional monthly plan: <strong>{estimate.carePlanName}</strong> at{" "}
                {formatMoney(estimate.recurringMonthlyInr, cur)}/month.
              </p>
            )}
          </div>

          {/* Milestones */}
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-muted">
              50% / 30% / 20% Milestone Payment Schedule
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {estimate.milestones.map((m) => (
                <div
                  key={m.percent}
                  className="rounded-2xl border border-outline/50 bg-surface p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-extrabold text-primary">
                      {m.percent}%
                    </span>
                    <span className="font-mono text-sm font-extrabold text-ink">
                      {formatMoney(m.amountInr, cur)}
                    </span>
                  </div>
                  <div className="mt-2 text-xs font-bold text-ink">{m.label}</div>
                  <div className="mt-0.5 text-[11px] text-ink-muted">{m.description}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Stack & Roadmap */}
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-muted">
                Recommended Architecture
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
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
            </div>

            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-muted">
                Delivery Phases
              </h2>
              <ul className="mt-3 space-y-2 text-xs">
                {estimate.deliveryPhases.map((p) => (
                  <li key={p.phase} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>
                      <strong>
                        {p.title} ({p.weeks}):
                      </strong>{" "}
                      <span className="text-ink-muted">{p.deliverable}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
