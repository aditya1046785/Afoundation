import { Metadata } from "next";
import Link from "next/link";
import { getAdminDonationsLedger } from "@/logic/donations";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Heart, IndianRupee, TrendingUp } from "lucide-react";
import { PAYMENT_STATUS_LABELS } from "@/lib/constants";
import { ListExportButton } from "@/components/dashboard/ListExportButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Donations | Admin Dashboard" };

const statusColors: Record<string, string> = {
    COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    PENDING: "bg-orange-50 text-orange-700 border-orange-200",
    FAILED: "bg-red-50 text-red-700 border-red-200",
    REFUNDED: "bg-brand-neutral-50 text-brand-neutral-700 border-brand-neutral-200",
};

export default async function AdminDonationsPage({ searchParams }: { searchParams: Promise<{ benefit?: string; page?: string }> }) {
    const params = await searchParams;
    const ledger = await getAdminDonationsLedger(params);
    const filters = [
        { value: "all", label: "All donors", count: ledger.totalRecords },
        { value: "yes", label: "Wants 80G", count: ledger.yesCount },
        { value: "no", label: "No 80G", count: ledger.noCount },
        { value: "unspecified", label: "Unspecified", count: ledger.unspecifiedCount },
    ] as const;

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h1 className="font-serif text-2xl font-bold text-brand-neutral-900">Donations</h1>
                    <p className="text-brand-neutral-500 text-sm mt-1">Track and manage all donations</p>
                </div>
                <ListExportButton
                    dataset="donations"
                    label="Download List"
                    filters={{ benefit: ledger.filter }}
                    hasActiveFilters={ledger.filter !== "all"}
                />
            </div>

            <div className="grid grid-cols-3 gap-4">
                <Card className="border-0 shadow-sm"><CardContent className="p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center"><IndianRupee className="w-6 h-6 text-amber-600" /></div>
                    <div><p className="text-2xl font-bold text-brand-neutral-900">{formatCurrency(ledger.totalAmount)}</p><p className="text-xs text-brand-neutral-500">Total Collected</p></div>
                </CardContent></Card>
                <Card className="border-0 shadow-sm"><CardContent className="p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center"><TrendingUp className="w-6 h-6 text-emerald-700" /></div>
                    <div><p className="text-2xl font-bold text-brand-neutral-900">{ledger.completedCount}</p><p className="text-xs text-brand-neutral-500">Successful Donations</p></div>
                </CardContent></Card>
                <Card className="border-0 shadow-sm"><CardContent className="p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center"><Heart className="w-6 h-6 text-blue-700" /></div>
                    <div><p className="text-2xl font-bold text-brand-neutral-900">{ledger.totalRecords}</p><p className="text-xs text-brand-neutral-500">Total Records</p></div>
                </CardContent></Card>
            </div>

            <nav aria-label="Filter donors by 80G preference" className="flex flex-wrap gap-2">
                {filters.map(({ value, label, count }) => (
                    <Link key={value} href={value === "all" ? "/admin/donations" : `/admin/donations?benefit=${value}`} aria-current={ledger.filter === value ? "page" : undefined}
                        className={`rounded-lg border px-3 py-2 text-sm font-medium ${ledger.filter === value ? "border-emerald-700 bg-emerald-700 text-white" : "border-brand-neutral-200 bg-white text-brand-neutral-700 hover:bg-brand-neutral-50"}`}>
                        {label} ({count})
                    </Link>
                ))}
            </nav>

            <Card className="border-0 shadow-sm"><CardContent className="p-0"><div className="overflow-x-auto"><Table>
                <TableHeader><TableRow className="bg-brand-neutral-50">
                    <TableHead className="text-xs font-semibold">Receipt #</TableHead>
                    <TableHead className="text-xs font-semibold">Donor</TableHead>
                    <TableHead className="text-xs font-semibold">Amount</TableHead>
                    <TableHead className="text-xs font-semibold">Purpose</TableHead>
                    <TableHead className="text-xs font-semibold">80G preference</TableHead>
                    <TableHead className="text-xs font-semibold">Status</TableHead>
                    <TableHead className="text-xs font-semibold">Date</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                    {ledger.donations.map((d) => (
                        <TableRow key={d.id} className="hover:bg-brand-neutral-50">
                            <TableCell><code className="text-xs bg-brand-neutral-100 px-2 py-0.5 rounded">{d.receiptNumber}</code></TableCell>
                            <TableCell><p className="text-sm font-medium text-brand-neutral-800">{d.donorName}</p><p className="text-xs text-brand-neutral-400">{d.donorEmail}</p></TableCell>
                            <TableCell className="font-bold text-sm">{formatCurrency(d.amount)}</TableCell>
                            <TableCell className="text-sm text-brand-neutral-500">{d.purpose || "General"}</TableCell>
                            <TableCell className="text-sm text-brand-neutral-500">{d.wants80G === true ? "Wants 80G" : d.wants80G === false ? "No 80G" : "Unspecified"}</TableCell>
                            <TableCell><Badge className={`text-xs border ${statusColors[d.status] || ""}`}>{PAYMENT_STATUS_LABELS[d.status as keyof typeof PAYMENT_STATUS_LABELS] || d.status}</Badge></TableCell>
                            <TableCell className="text-xs text-brand-neutral-500">{formatDate(d.createdAt)}</TableCell>
                        </TableRow>
                    ))}
                    {ledger.donations.length === 0 && <TableRow><TableCell colSpan={7} className="py-8 text-center text-sm text-brand-neutral-500">No donations in this category.</TableCell></TableRow>}
                </TableBody>
            </Table></div></CardContent></Card>

            {ledger.totalPages > 1 && <div className="flex items-center justify-between text-sm text-brand-neutral-600">
                <span>Page {ledger.page} of {ledger.totalPages}</span>
                <div className="flex gap-2">
                    {ledger.page > 1 && <Link className="rounded-lg border bg-white px-3 py-2" href={`/admin/donations?benefit=${ledger.filter}&page=${ledger.page - 1}`}>Previous</Link>}
                    {ledger.page < ledger.totalPages && <Link className="rounded-lg border bg-white px-3 py-2" href={`/admin/donations?benefit=${ledger.filter}&page=${ledger.page + 1}`}>Next</Link>}
                </div>
            </div>}
        </div>
    );
}
