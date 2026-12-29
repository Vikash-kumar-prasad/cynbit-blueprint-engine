"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, ExternalLink, Search } from "lucide-react";
import type { InquiryRecord } from "@/lib/store";
import { formatMoney } from "@/lib/pricing";
import type { LeadStatus } from "@/lib/validation";

const STATUS_META: Record<LeadStatus, { label: string; style: string }> = {
  new: { label: "New", style: "bg-secondary-container text-secondary" },
  scoped: { label: "Scoped", style: "bg-primary/12 text-primary" },
  contacted: { label: "Contacted", style: "bg-tertiary-fixed/70 text-tertiary" },
  won: { label: "Won", style: "bg-emerald-100 text-emerald-800" },
};

export function LeadsConsole({ initialInquiries }: { initialInquiries: InquiryRecord[] }) {
  const [inquiries, setInquiries] = useState<InquiryRecord[]>(initialInquiries);
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inquiries.filter((item) => {
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.company ?? "").toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q) ||
        item.estimate.packageName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [inquiries, statusFilter, query]);

  const totalPipelineInr = filtered.reduce((sum, item) => sum + item.estimate.totalInr, 0);

  async function updateStatus(id: string, nextStatus: LeadStatus) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        setInquiries((prev) =>
          prev.map((row) => (row.id === id ? (data.inquiry as InquiryRecord) : row))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  }

  function exportCsv() {
    const header = [
      "Reference",
      "Created",
      "Status",
      "Name",
      "Email",
      "Company",
      "Package",
      "Total INR",
      "Weeks",
    ];
    const rows = filtered.map((item) => [
      item.referenceCode,
      item.createdAt,
      item.status,
      item.fullName,
      item.email,
      item.company ?? "",
      item.estimate.packageName,
      String(item.estimate.totalInr),
      String(item.estimate.estimatedWeeks),
    ]);
    const csv = [header, ...rows]
      .map((cols) => cols.map((c) => `"${c.replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cynbit-scoped-leads.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-outline/50 bg-surface-lowest p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            Scoped Inquiries
          </p>
          <p className="mt-1 text-3xl font-extrabold text-ink">{filtered.length}</p>
        </div>
        <div className="rounded-2xl border border-outline/50 bg-surface-lowest p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            Pipeline Value (INR)
          </p>
          <p className="mt-1 text-3xl font-extrabold text-primary">
            {formatMoney(totalPipelineInr, "INR")}
          </p>
        </div>
        <div className="rounded-2xl border border-outline/50 bg-surface-lowest p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            New Unreviewed
          </p>
          <p className="mt-1 text-3xl font-extrabold text-ink">
            {inquiries.filter((i) => i.status === "new").length}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-outline/50 bg-surface-lowest p-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <label htmlFor="lead-search" className="sr-only">
            Search scoped leads
          </label>
          <input
            id="lead-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, company, package, or ref..."
            className="w-full rounded-full border border-outline/70 bg-surface py-2 pl-10 pr-4 text-sm text-ink focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["all", "new", "scoped", "contacted", "won"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              aria-pressed={statusFilter === status}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition-colors ${
                statusFilter === status
                  ? "bg-primary text-white"
                  : "border border-outline/60 bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              {status}
            </button>
          ))}
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-outline bg-white px-3.5 py-1.5 text-xs font-bold text-ink hover:border-primary hover:text-primary"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-3xl border border-outline/50 bg-surface-lowest shadow-sm">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-outline/40 bg-surface-low text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            <tr>
              <th className="px-5 py-3.5">Reference</th>
              <th className="px-5 py-3.5">Lead</th>
              <th className="px-5 py-3.5">Scoped Package</th>
              <th className="px-5 py-3.5">Estimate</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Blueprint</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline/30">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-surface/60">
                <td className="px-5 py-4 font-mono text-xs font-bold text-primary">
                  {item.referenceCode}
                </td>
                <td className="px-5 py-4">
                  <div className="font-bold text-ink">{item.fullName}</div>
                  <div className="text-xs text-ink-muted">
                    {item.company ? `${item.company} • ` : ""}
                    {item.email}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="font-semibold text-ink">{item.estimate.packageName}</div>
                  <div className="text-xs text-ink-muted">
                    {item.estimate.addons.length} add-on(s) • ~{item.estimate.estimatedWeeks} wk
                  </div>
                </td>
                <td className="px-5 py-4 font-mono text-xs font-bold text-ink">
                  {formatMoney(item.estimate.totalInr, item.estimate.currency)}
                  {item.estimate.recurringMonthlyInr > 0 && (
                    <div className="font-sans text-[10px] font-medium text-ink-muted">
                      +{formatMoney(item.estimate.recurringMonthlyInr, item.estimate.currency)}/mo
                    </div>
                  )}
                </td>
                <td className="px-5 py-4">
                  <label htmlFor={`status-${item.id}`} className="sr-only">
                    Status for {item.fullName}
                  </label>
                  <select
                    id={`status-${item.id}`}
                    value={item.status}
                    disabled={updatingId === item.id}
                    onChange={(e) => updateStatus(item.id, e.target.value as LeadStatus)}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_META[item.status].style}`}
                  >
                    <option value="new">New</option>
                    <option value="scoped">Scoped</option>
                    <option value="contacted">Contacted</option>
                    <option value="won">Won</option>
                  </select>
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    href={`/blueprint/${item.referenceCode}`}
                    className="inline-flex items-center gap-1 rounded-full bg-surface-low px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary hover:text-white"
                  >
                    Open
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-ink-muted">
                  No scoped leads match your current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
