import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { calculateEstimate, type EstimateBreakdown } from "./pricing.ts";
import type { CreateInquiryPayload, LeadStatus } from "./validation.ts";

export interface InquiryRecord {
  id: string;
  referenceCode: string;
  createdAt: string;
  status: LeadStatus;
  notes?: string;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  industry?: string;
  currentUrl?: string;
  message: string;
  estimate: EstimateBreakdown;
}

const DATA_FILE = path.join(process.cwd(), "data", "inquiries.json");

function seedRecords(): InquiryRecord[] {
  return [
    {
      id: "seed-cyn-1042",
      referenceCode: "CYN-2026-1042",
      createdAt: "2026-12-27T09:15:00.000Z",
      status: "scoped",
      notes: "Discovery call scheduled — wants WhatsApp lead capture + FAQ RAG bot.",
      fullName: "Aarav Mehta",
      email: "aarav@jaipurcrafts.in",
      phone: "+91 98290 44120",
      company: "Jaipur Heritage Crafts",
      industry: "D2C Retail",
      currentUrl: "https://jaipurcrafts.in",
      message: "Moving from Instagram DMs to a fast D2C storefront with Razorpay checkout and automated order updates.",
      estimate: calculateEstimate({
        packageId: "ecommerce-website",
        addonIds: ["whatsapp-automation", "security-a11y-pack"],
        extraPages: 2,
        carePlanId: "growth-care",
        timeline: "standard",
        includeGst: true,
        currency: "INR",
      }),
    },
    {
      id: "seed-cyn-1043",
      referenceCode: "CYN-2026-1043",
      createdAt: "2026-12-28T13:40:00.000Z",
      status: "new",
      fullName: "Elena Kowalski",
      email: "elena@northstarops.co",
      company: "Northstar Logistics",
      industry: "Supply Chain",
      message: "Looking to automate 60+ weekly vendor invoice PDFs into our ERP with an exception review dashboard.",
      estimate: calculateEstimate({
        packageId: "ai-doc-pipeline",
        addonIds: ["crm-webhook-sync"],
        extraPages: 0,
        carePlanId: "priority-care",
        timeline: "accelerated",
        includeGst: false,
        currency: "USD",
      }),
    },
    {
      id: "seed-cyn-1044",
      referenceCode: "CYN-2026-1044",
      createdAt: "2026-12-29T05:10:00.000Z",
      status: "contacted",
      notes: "Sent architecture PDF & confirmed Launch Offer slot #4.",
      fullName: "Riya Sharma",
      email: "riya@medbridgeclinic.in",
      company: "MedBridge Diagnostics",
      industry: "Healthcare",
      message: "Need a credible 7-page website with appointment booking CTA, CMS for health blogs, and local SEO setup.",
      estimate: calculateEstimate({
        packageId: "business-website",
        addonIds: ["cms-integration", "whatsapp-automation"],
        extraPages: 0,
        carePlanId: "growth-care",
        timeline: "standard",
        includeGst: true,
        currency: "INR",
      }),
    },
  ];
}

// Keep in-memory fallback safe across module reloads in serverless environments
const globalStore = globalThis as typeof globalThis & {
  __cynbitInquiries?: InquiryRecord[];
};

function readStore(): InquiryRecord[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf8");
      const parsed = JSON.parse(raw) as InquiryRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        globalStore.__cynbitInquiries = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back to in-memory store (e.g., read-only Vercel serverless filesystem)
  }

  if (!globalStore.__cynbitInquiries) {
    globalStore.__cynbitInquiries = seedRecords();
  }
  return globalStore.__cynbitInquiries;
}

function writeStore(records: InquiryRecord[]): void {
  globalStore.__cynbitInquiries = records;
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(records, null, 2), "utf8");
  } catch {
    // Serverless environments may have read-only FS; in-memory state stays valid per instance
  }
}

export function listInquiries(): InquiryRecord[] {
  return [...readStore()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getInquiryById(id: string): InquiryRecord | undefined {
  const normalized = id.trim().toLowerCase();
  return readStore().find(
    (item) =>
      item.id.toLowerCase() === normalized ||
      item.referenceCode.toLowerCase() === normalized
  );
}

export function createInquiry(payload: CreateInquiryPayload): InquiryRecord {
  const records = readStore();
  const shortNum = crypto.randomInt(2000, 9999);
  const id = `bp-${crypto.randomBytes(4).toString("hex")}`;
  const referenceCode = `CYN-2026-${shortNum}`;

  // Server-authoritative recalculation prevents client-side price tampering
  const estimate = calculateEstimate(payload.estimateInput);

  const record: InquiryRecord = {
    id,
    referenceCode,
    createdAt: new Date().toISOString(),
    status: "new",
    fullName: payload.fullName,
    email: payload.email,
    phone: payload.phone || undefined,
    company: payload.company || undefined,
    industry: payload.industry || undefined,
    currentUrl: payload.currentUrl || undefined,
    message: payload.message,
    estimate,
  };

  records.unshift(record);
  writeStore(records);
  return record;
}

export function updateInquiry(
  id: string,
  updates: { status?: LeadStatus; notes?: string }
): InquiryRecord | undefined {
  const records = readStore();
  const idx = records.findIndex(
    (item) =>
      item.id.toLowerCase() === id.toLowerCase() ||
      item.referenceCode.toLowerCase() === id.toLowerCase()
  );
  if (idx === -1) return undefined;

  const updated: InquiryRecord = {
    ...records[idx],
    ...(updates.status ? { status: updates.status } : {}),
    ...(updates.notes !== undefined ? { notes: updates.notes } : {}),
  };
  records[idx] = updated;
  writeStore(records);
  return updated;
}
