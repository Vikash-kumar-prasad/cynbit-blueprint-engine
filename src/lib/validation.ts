import { z } from "zod";
import { CARE_PLANS, PACKAGES } from "./catalog.ts";

const packageIds = PACKAGES.map((p) => p.id) as [string, ...string[]];
const carePlanIds = CARE_PLANS.map((c) => c.id) as [string, ...string[]];

export const estimateSchema = z.object({
  packageId: z.enum(packageIds),
  addonIds: z.array(z.string()).max(12).default([]),
  extraPages: z.number().int().min(0).max(30).default(0),
  carePlanId: z.enum(carePlanIds).default("none"),
  timeline: z.enum(["standard", "accelerated"]).default("standard"),
  includeGst: z.boolean().default(true),
  currency: z.enum(["INR", "USD"]).default("INR"),
});

export const createInquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(100),
  email: z.string().trim().email("Please enter a valid work email.").max(120),
  phone: z
    .string()
    .trim()
    .max(25)
    .optional()
    .or(z.literal("")),
  company: z.string().trim().max(100).optional().or(z.literal("")),
  industry: z.string().trim().max(80).optional().or(z.literal("")),
  currentUrl: z
    .string()
    .trim()
    .max(200)
    .optional()
    .or(z.literal(""))
    .refine(
      (val) => !val || /^https?:\/\//i.test(val) || /^[a-z0-9.-]+\.[a-z]{2,}/i.test(val),
      "Enter a valid website URL (e.g. https://example.com)."
    ),
  message: z
    .string()
    .trim()
    .min(10, "Tell us at least a sentence about your goals.")
    .max(2000),
  consent: z.literal(true, {
    errorMap: () => ({ message: "Please confirm you understand the scoping estimate terms." }),
  }),
  estimateInput: estimateSchema,
});

export const leadStatusSchema = z.enum(["new", "scoped", "contacted", "won"]);

export const updateInquiryStatusSchema = z.object({
  status: leadStatusSchema,
  notes: z.string().trim().max(500).optional(),
});

export type EstimatePayload = z.infer<typeof estimateSchema>;
export type CreateInquiryPayload = z.infer<typeof createInquirySchema>;
export type LeadStatus = z.infer<typeof leadStatusSchema>;
