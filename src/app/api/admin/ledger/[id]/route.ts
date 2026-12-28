import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ledgerEntrySchema } from "@/schemas/ledger";
import { deleteLedgerEntry, updateLedgerEntry } from "@/logic/ledger";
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

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const access = await requireStaff();
  if (access.error) return access.error;
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = ledgerEntrySchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message || "Invalid ledger entry";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
  const result = await updateLedgerEntry(id, parsed.data);
  if ("locked" in result) {
    return NextResponse.json({ success: false, error: "Donations are locked entries and cannot be edited here" }, { status: 403 });
  }
  if ("notFound" in result) {
    return NextResponse.json({ success: false, error: "Ledger entry not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: result.row });
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const access = await requireStaff();
  if (access.error) return access.error;
  const { id } = await context.params;
  const result = await deleteLedgerEntry(id);
  if ("locked" in result) {
    return NextResponse.json({ success: false, error: "Donations are locked entries and cannot be deleted here" }, { status: 403 });
  }
  if ("notFound" in result) {
    return NextResponse.json({ success: false, error: "Ledger entry not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, message: "Ledger entry deleted" });
}
