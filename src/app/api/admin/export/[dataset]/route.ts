import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { exportAdminDataset } from "@/logic/admin-export-queries";
import type { ExportScope } from "@/types/admin-export";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ dataset: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const { dataset } = await context.params;
  const sp = request.nextUrl.searchParams;
  const scope: ExportScope = sp.get("scope") === "all" ? "all" : "filtered";

  const result = await exportAdminDataset({
    dataset,
    role: session.user.role,
    filters: {
      scope,
      search: sp.get("search") || undefined,
      source: sp.get("source") || undefined,
      benefit: sp.get("benefit") || undefined,
      membershipType: sp.get("membershipType") || undefined,
      isApproved: sp.get("isApproved") || undefined,
      partnerFilter: sp.get("partnerFilter") || undefined,
      eventId: sp.get("eventId") || undefined,
      dateFrom: sp.get("dateFrom") || undefined,
      dateTo: sp.get("dateTo") || undefined,
      year: sp.get("year") || undefined,
      month: sp.get("month") || undefined,
      ledgerType: sp.get("ledgerType") || undefined,
      category: sp.get("category") || undefined,
    },
  });

  if (result.error) {
    return NextResponse.json({ success: false, error: result.error }, { status: result.status });
  }

  return NextResponse.json(
    { success: true, data: result.data },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
