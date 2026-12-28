import type { Metadata } from "next";
import { getLedgerDashboardData } from "@/logic/ledger";
import { LedgerClient } from "@/components/dashboard/ledger/LedgerClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Income & Expenses | Admin Dashboard" };

export default async function AdminLedgerPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const initialData = await getLedgerDashboardData(params);
  return <LedgerClient initialData={initialData} />;
}
