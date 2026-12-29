import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, ShieldAlert, ShieldCheck } from "lucide-react";
import {
  AUDITED_DOMAIN,
  AUDIT_DATE,
  AUDIT_FINDINGS,
  PAGE_PAYLOADS,
  SECURITY_HEADERS_COMPARISON,
} from "@/lib/auditData";

export const metadata: Metadata = {
  title: "Live Site Audit",
  description:
    "Empirical user and developer audit of cynbit.in detailing conversion gaps, SSR form visibility, accessibility issues, SEO titles, and HTTP security headers.",
};

const SEVERITY_STYLE = {
  high: "bg-red-100 text-red-800 border-red-200",
  medium: "bg-tertiary-fixed/70 text-tertiary border-tertiary/20",
  low: "bg-surface-low text-ink-muted border-outline",
};

export default function AuditPage() {
  const maxKb = Math.max(...PAGE_PAYLOADS.map((p) => p.htmlKb));
  const fixedCount = AUDIT_FINDINGS.filter((f) => f.fixed).length;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <section className="bg-blueprint-grid rounded-[2rem] border border-outline/40 bg-surface-lowest px-6 py-10 shadow-sm sm:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-primary">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Evidence-Based Analysis • {AUDIT_DATE}
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Developer &amp; UX Audit of {AUDITED_DOMAIN}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
              Real findings inspected directly from Cynbit&apos;s production HTTP headers, SSR HTML,
              stylesheet tokens, and conversion flows — explaining <em>why</em> this prototype exists
              and what it fixes.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-primary-container"
          >
            Try the Working Fix
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 border-t border-outline/40 pt-6 sm:grid-cols-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Findings Logged
            </div>
            <div className="mt-1 text-2xl font-extrabold text-ink">{AUDIT_FINDINGS.length}</div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Fixed in Prototype
            </div>
            <div className="mt-1 text-2xl font-extrabold text-primary">
              {fixedCount} / {AUDIT_FINDINGS.length}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Missing Sec. Headers
            </div>
            <div className="mt-1 text-2xl font-extrabold text-red-700">6 of 6</div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Detected Stack
            </div>
            <div className="mt-1 text-lg font-extrabold text-ink">Next.js + nginx</div>
          </div>
        </div>
      </section>

      {/* Security headers comparison */}
      <section className="mt-8 rounded-3xl border border-outline/50 bg-surface-lowest p-6 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
              Security Hardening
            </p>
            <h2 className="text-xl font-extrabold text-ink">
              HTTP Response Headers: Live Site vs. This Prototype
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Configured in next.config.ts
          </span>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="border-b border-outline/50 bg-surface-low uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-bold">Header</th>
                <th className="px-4 py-3 font-bold">Live cynbit.in</th>
                <th className="px-4 py-3 font-bold">Blueprint Prototype</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline/30">
              {SECURITY_HEADERS_COMPARISON.map((row) => (
                <tr key={row.header}>
                  <td className="px-4 py-3 font-mono font-bold text-ink">{row.header}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 font-semibold text-red-700">
                      <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                      {row.liveSite}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-primary">{row.prototype}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Payload comparison */}
      <section className="mt-8 rounded-3xl border border-outline/50 bg-surface-lowest p-6 shadow-sm sm:p-7">
        <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
          Performance &amp; Routing Snapshot
        </p>
        <h2 className="text-xl font-extrabold text-ink">Raw SSR HTML Payload by Route</h2>
        <div className="mt-5 space-y-3">
          {PAGE_PAYLOADS.map((p) => {
            const pct = Math.max(4, Math.round((p.htmlKb / maxKb) * 100));
            return (
              <div key={p.route} className="grid items-center gap-3 sm:grid-cols-12">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-ink sm:col-span-3">
                  <span>{p.route}</span>
                  {p.status === 404 && (
                    <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-800">
                      404
                    </span>
                  )}
                </div>
                <div className="sm:col-span-6">
                  <div className="h-3 w-full overflow-hidden rounded-full bg-surface-low">
                    <div
                      className={`h-full rounded-full ${
                        p.status === 404
                          ? "bg-red-500"
                          : p.htmlKb > 180
                            ? "bg-tertiary"
                            : "bg-primary"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <div className="text-xs font-semibold text-ink-muted sm:col-span-3 sm:text-right">
                  {p.htmlKb.toFixed(1)} KB • {p.images} img • {p.forms} form
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Detailed findings */}
      <section className="mt-8 space-y-4">
        <h2 className="text-xl font-extrabold text-ink">Detailed Audit Findings</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {AUDIT_FINDINGS.map((f) => (
            <article
              key={f.id}
              className="flex flex-col rounded-3xl border border-outline/50 bg-surface-lowest p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${SEVERITY_STYLE[f.severity]}`}
                >
                  {f.severity} • {f.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                    f.fixed ? "text-primary" : "text-ink-muted"
                  }`}
                >
                  {f.fixed ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Fixed in Prototype
                    </>
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Documented in Report
                    </>
                  )}
                </span>
              </div>

              <h3 className="mt-3 text-base font-extrabold text-ink">{f.title}</h3>
              <p className="mt-1 font-mono text-[11px] font-semibold text-ink-muted">
                Route: {f.affectedUrl}
              </p>

              <dl className="mt-4 space-y-2.5 text-xs leading-relaxed">
                <div>
                  <dt className="font-bold uppercase tracking-wider text-ink-muted">Evidence</dt>
                  <dd className="mt-0.5 text-ink">{f.evidence}</dd>
                </div>
                <div>
                  <dt className="font-bold uppercase tracking-wider text-ink-muted">User Impact</dt>
                  <dd className="mt-0.5 text-ink-muted">{f.impact}</dd>
                </div>
                <div className="rounded-xl bg-primary/6 p-3">
                  <dt className="font-bold uppercase tracking-wider text-primary">Resolution</dt>
                  <dd className="mt-0.5 text-ink">{f.fixInPrototype}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
