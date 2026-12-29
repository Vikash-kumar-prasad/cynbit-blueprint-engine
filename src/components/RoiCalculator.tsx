"use client";

import { useMemo, useState } from "react";
import { TrendingUp, Clock, IndianRupee, Sparkles } from "lucide-react";
import { calculateAutomationROI, formatMoney } from "@/lib/pricing";
import type { Currency } from "@/lib/catalog";

interface RoiCalculatorProps {
  projectInvestmentInr: number;
  monthlyCareInr: number;
  currency: Currency;
}

export function RoiCalculator({
  projectInvestmentInr,
  monthlyCareInr,
  currency,
}: RoiCalculatorProps) {
  const [teamSize, setTeamSize] = useState(4);
  const [weeklyHours, setWeeklyHours] = useState(6);
  const [hourlyCostInr, setHourlyCostInr] = useState(450);
  const [capturePercent, setCapturePercent] = useState(60);

  const roi = useMemo(
    () =>
      calculateAutomationROI({
        teamSize,
        weeklyManualHoursPerPerson: weeklyHours,
        hourlyCostInr,
        automationCaptureRate: capturePercent / 100,
        projectInvestmentInr,
        monthlyCareInr,
      }),
    [teamSize, weeklyHours, hourlyCostInr, capturePercent, projectInvestmentInr, monthlyCareInr]
  );

  // Simple responsive SVG area chart geometry
  const width = 560;
  const height = 180;
  const padX = 44;
  const padY = 20;
  const maxVal = Math.max(
    1,
    ...roi.timeline.map((p) => Math.max(p.cumulativeSavingsInr, p.cumulativeCostInr))
  );
  const xAt = (idx: number) => padX + (idx / 11) * (width - padX * 1.3);
  const yAt = (val: number) => height - padY - (val / maxVal) * (height - padY * 2);

  const savingsPath = roi.timeline
    .map((p, i) => `${i === 0 ? "M" : "L"} ${xAt(i).toFixed(1)} ${yAt(p.cumulativeSavingsInr).toFixed(1)}`)
    .join(" ");
  const costPath = roi.timeline
    .map((p, i) => `${i === 0 ? "M" : "L"} ${xAt(i).toFixed(1)} ${yAt(p.cumulativeCostInr).toFixed(1)}`)
    .join(" ");
  const areaPath = `${savingsPath} L ${xAt(11).toFixed(1)} ${(height - padY).toFixed(1)} L ${xAt(0).toFixed(1)} ${(height - padY).toFixed(1)} Z`;

  return (
    <section
      aria-labelledby="roi-heading"
      className="rounded-3xl border border-outline/50 bg-surface-lowest p-6 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Business Case Simulator
          </p>
          <h2 id="roi-heading" className="mt-1 text-xl font-extrabold tracking-tight text-ink">
            Estimate 12-Month Efficiency &amp; ROI
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Model manual ops time saved against your live scoped investment of{" "}
            <strong className="text-ink">{formatMoney(projectInvestmentInr, currency)}</strong>.
          </p>
        </div>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
          {roi.paybackMonths !== null ? `Payback ~${roi.paybackMonths} mo` : "Adjust assumptions"}
        </span>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
            <label htmlFor="roi-team" className="text-ink">
              Team members impacted
            </label>
            <span className="font-mono font-bold text-primary">{teamSize} people</span>
          </div>
          <input
            id="roi-team"
            type="range"
            min={1}
            max={25}
            value={teamSize}
            onChange={(e) => setTeamSize(Number(e.target.value))}
            className="w-full accent-[#006067]"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
            <label htmlFor="roi-hours" className="text-ink">
              Manual hours / person / week
            </label>
            <span className="font-mono font-bold text-primary">{weeklyHours} hrs</span>
          </div>
          <input
            id="roi-hours"
            type="range"
            min={1}
            max={25}
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(Number(e.target.value))}
            className="w-full accent-[#006067]"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
            <label htmlFor="roi-cost" className="text-ink">
              Blended hourly cost (₹/hr)
            </label>
            <span className="font-mono font-bold text-primary">
              {formatMoney(hourlyCostInr, currency)}/hr
            </span>
          </div>
          <input
            id="roi-cost"
            type="range"
            min={200}
            max={2500}
            step={50}
            value={hourlyCostInr}
            onChange={(e) => setHourlyCostInr(Number(e.target.value))}
            className="w-full accent-[#006067]"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
            <label htmlFor="roi-capture" className="text-ink">
              Automation / conversion gain
            </label>
            <span className="font-mono font-bold text-primary">{capturePercent}%</span>
          </div>
          <input
            id="roi-capture"
            type="range"
            min={25}
            max={80}
            step={5}
            value={capturePercent}
            onChange={(e) => setCapturePercent(Number(e.target.value))}
            className="w-full accent-[#006067]"
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-surface-low p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Hours Saved / Mo
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-ink">{roi.monthlyHoursSaved}h</div>
        </div>
        <div className="rounded-2xl bg-surface-low p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            <IndianRupee className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            12-Mo Net Gain
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-primary">
            {formatMoney(roi.annualNetSavingsInr, currency)}
          </div>
        </div>
        <div className="rounded-2xl bg-surface-low p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            <TrendingUp className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Est. 12-Mo ROI
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-ink">
            {roi.roiPercent > 0 ? `+${roi.roiPercent}%` : `${roi.roiPercent}%`}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-outline/40 bg-surface p-3.5">
        <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-ink-muted">
          <span>Cumulative Value vs. Investment (Months 1–12)</span>
          <span className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-primary" /> Savings
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-tertiary" /> Cost
            </span>
          </span>
        </div>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-44 w-full overflow-visible"
          role="img"
          aria-label={`12-month cumulative ROI chart showing projected net gain of ${formatMoney(roi.annualNetSavingsInr, currency)}`}
        >
          {[0.25, 0.5, 0.75, 1].map((step) => {
            const y = yAt(maxVal * step);
            return (
              <g key={step}>
                <line
                  x1={padX}
                  x2={width - 14}
                  y1={y}
                  y2={y}
                  stroke="#bdc9ca"
                  strokeDasharray="3 4"
                  strokeOpacity="0.6"
                />
                <text
                  x={padX - 6}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="#4b5d60"
                >
                  {formatMoney(maxVal * step, currency)}
                </text>
              </g>
            );
          })}
          <path d={areaPath} fill="#006067" fillOpacity="0.1" />
          <path d={savingsPath} fill="none" stroke="#006067" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d={costPath}
            fill="none"
            stroke="#986400"
            strokeWidth="2"
            strokeDasharray="5 4"
            strokeLinecap="round"
          />
          {roi.timeline
            .filter((_, i) => i % 2 === 1 || i === 0)
            .map((p) => {
              const i = p.month - 1;
              return (
                <text
                  key={p.month}
                  x={xAt(i)}
                  y={height - 4}
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="#4b5d60"
                >
                  {p.label}
                </text>
              );
            })}
        </svg>
      </div>
    </section>
  );
}
