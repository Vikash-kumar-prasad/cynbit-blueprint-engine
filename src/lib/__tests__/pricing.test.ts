import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateAutomationROI,
  calculateEstimate,
  formatMoney,
  recommendPackage,
} from "../pricing.ts";

test("Launch Website with GST calculates exact 50/30/20 milestones with zero rounding drift", () => {
  const estimate = calculateEstimate({
    packageId: "launch-website",
    addonIds: ["whatsapp-automation"],
    extraPages: 2,
    carePlanId: "basic-care",
    timeline: "standard",
    includeGst: true,
    currency: "INR",
  });

  // 4999 base + 2*1125 extra + 2999 addon = 10248 subtotal
  assert.equal(estimate.subtotalInr, 10248);
  assert.equal(estimate.gstAmountInr, Math.round(10248 * 0.18));
  assert.equal(estimate.totalInr, estimate.subtotalInr + estimate.gstAmountInr);
  assert.equal(estimate.recurringMonthlyInr, 499);
  assert.equal(estimate.promoSavingsInr, 5000); // 9999 - 4999

  const milestoneSum = estimate.milestones.reduce((acc, m) => acc + m.amountInr, 0);
  assert.equal(milestoneSum, estimate.totalInr);
  assert.deepEqual(
    estimate.milestones.map((m) => m.percent),
    [50, 30, 20]
  );
});

test("Accelerated timeline applies 25% sprint fee and reduces estimated duration", () => {
  const standard = calculateEstimate({
    packageId: "business-website",
    addonIds: [],
    extraPages: 0,
    carePlanId: "none",
    timeline: "standard",
    includeGst: false,
    currency: "INR",
  });

  const accelerated = calculateEstimate({
    packageId: "business-website",
    addonIds: [],
    extraPages: 0,
    carePlanId: "none",
    timeline: "accelerated",
    includeGst: false,
    currency: "INR",
  });

  assert.equal(accelerated.rushFeeInr, Math.round(standard.subtotalInr * 0.25));
  assert.equal(accelerated.subtotalInr, standard.subtotalInr + accelerated.rushFeeInr);
  assert.ok(accelerated.estimatedWeeks < standard.estimatedWeeks);
});

test("Duplicate addon IDs are deduplicated server-side", () => {
  const res = calculateEstimate({
    packageId: "launch-website",
    addonIds: ["cms-integration", "cms-integration", "non-existent"],
    extraPages: 0,
    carePlanId: "none",
    timeline: "standard",
    includeGst: false,
    currency: "INR",
  });

  assert.equal(res.addons.length, 1);
  assert.equal(res.addonsInr, 2999);
});

test("Unknown package throws a clear error", () => {
  assert.throws(
    () =>
      calculateEstimate({
        packageId: "unknown-tier",
        addonIds: [],
        extraPages: 0,
        carePlanId: "none",
        timeline: "standard",
        includeGst: false,
        currency: "INR",
      }),
    /Unknown package id/
  );
});

test("AI Automation ROI computes positive payback and 12-month curve", () => {
  const roi = calculateAutomationROI({
    teamSize: 4,
    weeklyManualHoursPerPerson: 8,
    hourlyCostInr: 450,
    automationCaptureRate: 0.65,
    projectInvestmentInr: 29999,
    monthlyCareInr: 999,
  });

  assert.ok(roi.monthlyHoursSaved > 0);
  assert.ok(roi.monthlyCostSavedInr > 0);
  assert.ok(roi.paybackMonths !== null && roi.paybackMonths < 2);
  assert.ok(roi.roiPercent > 100);
  assert.equal(roi.timeline.length, 12);
  assert.ok(roi.timeline[11].netInr > roi.timeline[0].netInr);
});

test("Smart recommender maps goals accurately", () => {
  const r1 = recommendPackage({ goal: "presence", stage: "early", urgency: "flexible" });
  assert.equal(r1.packageId, "launch-website");

  const r2 = recommendPackage({ goal: "automation", stage: "growing", urgency: "soon" });
  assert.equal(r2.track, "ai");
  assert.equal(r2.timeline, "accelerated");

  const r3 = recommendPackage({ goal: "platform", stage: "early", urgency: "flexible" });
  assert.equal(r3.packageId, "custom-web-app");
});

test("Currency formatter supports INR and USD", () => {
  assert.match(formatMoney(9999, "INR"), /9,999/);
  assert.match(formatMoney(8400, "USD"), /\$100/);
});
