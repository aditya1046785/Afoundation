import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!["APPROVED", "REJECTED", "HIDDEN"].includes(body?.status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  const { id } = await params;
  // Paid companies can be hidden, but cannot bypass payment through approval.
  const result = await prisma.partnerApplication.updateMany({
    where: { id, ...(body.status === "HIDDEN" ? { status: "APPROVED" } : { mode: "REQUEST", status: "PENDING" }) },
    data: { status: body.status },
  });
  if (!result.count) return NextResponse.json({ error: "This application has already changed. Refresh and try again." }, { status: 409 });
  revalidatePath("/"); revalidatePath("/admin/partners");
  return NextResponse.json({ success: true });
}
