import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ledgerEntrySchema } from "@/schemas/ledger";
import { createLedgerEntry, getLedgerDashboardData } from "@/logic/ledger";
import { isLedgerStaff } from "@/logic/ledger-utils";

async function requireStaff() {
  const session = await auth();
  if (!session?.user) {
    return { error: NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }) };
  }
  if (!isLedgerStaff(session.user.role)) {
    return { error: NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 }) };
  }
  return { user: session.user };
}

export async function GET(request: NextRequest) {
  const access = await requireStaff();
  if (access.error) return access.error;
  const sp = request.nextUrl.searchParams;
  const data = await getLedgerDashboardData({
    year: sp.get("year") || undefined,
    month: sp.get("month") || undefined,
    type: sp.get("type") || undefined,
    category: sp.get("category") || undefined,
    search: sp.get("search") || undefined,
  });
  return NextResponse.json({ success: true, data }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const access = await requireStaff();
  if (access.error) return access.error;
  const body = await request.json().catch(() => null);
  const parsed = ledgerEntrySchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message || "Invalid ledger entry";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
  const data = await createLedgerEntry(parsed.data, { id: access.user.id, name: access.user.name });
  return NextResponse.json({ success: true, data }, { status: 201 });
}
