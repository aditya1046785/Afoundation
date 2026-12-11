import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { partnerApplicationStatusSchema } from "@/types/partners";
import { updatePartnerApplicationStatus } from "@/logic/partner-applications";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  const parsed = partnerApplicationStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const { id } = await params;
  const result = await updatePartnerApplicationStatus(id, parsed.data.status);
  return NextResponse.json(result.body, result.status ? { status: result.status } : undefined);
}
