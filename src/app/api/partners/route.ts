import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { partnersSchema } from "@/lib/partners";
import { saveCuratedPartners } from "@/logic/partners";

export async function PUT(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  const result = partnersSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ success: false, error: result.error.issues[0]?.message || "Invalid partners." }, { status: 400 });
  }
  try {
    await saveCuratedPartners(result.data);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Save partners error:", error);
    return NextResponse.json({ success: false, error: "Unable to save partners. Please try again." }, { status: 500 });
  }
}
