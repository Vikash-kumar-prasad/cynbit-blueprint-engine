import { NextResponse } from "next/server";
import { createInquiry, listInquiries } from "@/lib/store";
import { createInquirySchema, leadStatusSchema } from "@/lib/validation";

// Simple sliding-window rate limiter per IP (protects public inquiry endpoint)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 10;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return false;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const statusParam = searchParams.get("status");
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();

  let items = listInquiries();

  if (statusParam && statusParam !== "all") {
    const parsedStatus = leadStatusSchema.safeParse(statusParam);
    if (parsedStatus.success) {
      items = items.filter((item) => item.status === parsedStatus.data);
    }
  }

  if (query) {
    items = items.filter(
      (item) =>
        item.fullName.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query) ||
        (item.company ?? "").toLowerCase().includes(query) ||
        item.referenceCode.toLowerCase().includes(query) ||
        item.estimate.packageName.toLowerCase().includes(query)
    );
  }

  return NextResponse.json({
    inquiries: items,
    total: items.length,
  });
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createInquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please fix the highlighted fields before submitting.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const record = createInquiry(parsed.data);

    return NextResponse.json(
      {
        inquiry: record,
        blueprintUrl: `/blueprint/${record.referenceCode}`,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to save inquiry";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
