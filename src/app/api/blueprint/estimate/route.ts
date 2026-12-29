import { NextResponse } from "next/server";
import { calculateEstimate } from "@/lib/pricing";
import { estimateSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = estimateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid estimate configuration",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const estimate = calculateEstimate(parsed.data);
    return NextResponse.json({ estimate }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to compute estimate";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
