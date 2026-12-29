import { NextResponse } from "next/server";
import { getInquiryById, updateInquiry } from "@/lib/store";
import { updateInquiryStatusSchema } from "@/lib/validation";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const record = getInquiryById(id);
  if (!record) {
    return NextResponse.json({ error: "Blueprint not found" }, { status: 404 });
  }
  return NextResponse.json({ inquiry: record });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const body = await req.json();
    const parsed = updateInquiryStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid status update", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updated = updateInquiry(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Blueprint not found" }, { status: 404 });
    }
    return NextResponse.json({ inquiry: updated });
  } catch {
    return NextResponse.json({ error: "Malformed request body" }, { status: 400 });
  }
}
