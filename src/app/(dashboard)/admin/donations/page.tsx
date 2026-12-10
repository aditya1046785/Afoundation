import { Metadata } from "next";
import prisma from "@/lib/prisma";
import Link from "next/link";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Heart, IndianRupee, TrendingUp } from "lucide-react";
import { PAYMENT_STATUS_LABELS } from "@/lib/constants";

export const metadata: Metadata = { title: "Donations | Admin Dashboard" };

type Filter = "all" | "yes" | "no" | "unspecified";

export default async function AdminDonationsPage({ searchParams }: { searchParams: Promise<{ benefit?: string; page?: string }> }) {
    const params = await searchParams;
    const filter: Filter = params.benefit === "yes" || params.benefit === "no" || params.benefit === "unspecified" ? params.benefit : "all";
    const requestedPage = Number(params.page);
    const pageSize = 50;
    const where: Prisma.DonationWhereInput = filter === "yes" ? { wants80G: true }
        : filter === "no" ? { wants80G: false }
        : filter === "unspecified" ? { wants80G: null } : {};
    const [totalAgg, completedCount, totalRecords, yesCount, noCount, unspecifiedCount, filteredCount] = await Promise.all([
        prisma.donation.aggregate({ where: { status: "COMPLETED" }, _sum: { amount: true } }),
        prisma.donation.count({ where: { status: "COMPLETED" } }),
        prisma.donation.count(),
        prisma.donation.count({ where: { wants80G: true } }),
        prisma.donation.count({ where: { wants80G: false } }),
        prisma.donation.count({ where: { wants80G: null } }),
        prisma.donation.count({ where }),
    ]);
    const totalAmount = totalAgg._sum.amount || 0;
    const totalPages = Math.max(1, Math.ceil(filteredCount / pageSize));
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, totalPages) : 1;
    const donations = await prisma.donation.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
    });
    const filters = [
        { value: "all", label: "All donors", count: totalRecords },
        { value: "yes", label: "Wants 80G", count: yesCount },
        { value: "no", label: "No 80G", count: noCount },
        { value: "unspecified", label: "Unspecified", count: unspecifiedCount },
    ] as const;

    const statusColors: Record<string, string> = {
        COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
        PENDING: "bg-orange-50 text-orange-700 border-orange-200",
        FAILED: "bg-red-50 text-red-700 border-red-200",
        REFUNDED: "bg-brand-neutral-50 text-brand-neutral-700 border-brand-neutral-200",
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div>
                <h1 className="font-serif text-2xl font-bold text-brand-neutral-900">Donations</h1>
                <p className="text-brand-neutral-500 text-sm mt-1">Track and manage all donations</p>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-3 gap-4">
                <Card className="border-0 shadow-sm">
                    <CardContent className="p-5 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center">
                            <IndianRupee className="w-6 h-6 text-amber-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-brand-neutral-900">{formatCurrency(totalAmount)}</p>
                            <p className="text-xs text-brand-neutral-500">Total Collected</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-0 shadow-sm">
                    <CardContent className="p-5 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-emerald-700" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-brand-neutral-900">{completedCount}</p>
                            <p className="text-xs text-brand-neutral-500">Successful Donations</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-0 shadow-sm">
                    <CardContent className="p-5 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                            <Heart className="w-6 h-6 text-blue-700" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-brand-neutral-900">{totalRecords}</p>
                            <p className="text-xs text-brand-neutral-500">Total Records</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <nav aria-label="Filter donors by 80G preference" className="flex flex-wrap gap-2">
                {filters.map(({ value, label, count }) => <Link key={value}
                    href={value === "all" ? "/admin/donations" : `/admin/donations?benefit=${value}`}
                    aria-current={filter === value ? "page" : undefined}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium ${filter === value ? "border-emerald-700 bg-emerald-700 text-white" : "border-brand-neutral-200 bg-white text-brand-neutral-700 hover:bg-brand-neutral-50"}`}>
                    {label} ({count})
                </Link>)}
            </nav>

            {/* Table */}
            <Card className="border-0 shadow-sm">
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-brand-neutral-50">
                                    <TableHead className="text-xs font-semibold">Receipt #</TableHead>
                                    <TableHead className="text-xs font-semibold">Donor</TableHead>
                                    <TableHead className="text-xs font-semibold">Amount</TableHead>
                                    <TableHead className="text-xs font-semibold">Purpose</TableHead>
                                    <TableHead className="text-xs font-semibold">80G preference</TableHead>
                                    <TableHead className="text-xs font-semibold">Status</TableHead>
                                    <TableHead className="text-xs font-semibold">Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {donations.map((d) => (
                                    <TableRow key={d.id} className="hover:bg-brand-neutral-50">
                                        <TableCell><code className="text-xs bg-brand-neutral-100 px-2 py-0.5 rounded">{d.receiptNumber}</code></TableCell>
                                        <TableCell>
                                            <p className="text-sm font-medium text-brand-neutral-800">{d.donorName}</p>
                                            <p className="text-xs text-brand-neutral-400">{d.donorEmail}</p>
                                        </TableCell>
                                        <TableCell className="font-bold text-sm">{formatCurrency(d.amount)}</TableCell>
                                        <TableCell className="text-sm text-brand-neutral-500">{d.purpose || "General"}</TableCell>
                                        <TableCell className="text-sm text-brand-neutral-500">{d.wants80G === true ? "Wants 80G" : d.wants80G === false ? "No 80G" : "Unspecified"}</TableCell>
                                        <TableCell>
                                            <Badge className={`text-xs border ${statusColors[d.status] || ""}`}>
                                                {PAYMENT_STATUS_LABELS[d.status as keyof typeof PAYMENT_STATUS_LABELS] || d.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-xs text-brand-neutral-500">{formatDate(d.createdAt)}</TableCell>
                                    </TableRow>
                                ))}
                                {donations.length === 0 && <TableRow><TableCell colSpan={7} className="py-8 text-center text-sm text-brand-neutral-500">No donations in this category.</TableCell></TableRow>}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
            {totalPages > 1 && <div className="flex items-center justify-between text-sm text-brand-neutral-600">
                <span>Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                    {page > 1 && <Link className="rounded-lg border bg-white px-3 py-2" href={`/admin/donations?benefit=${filter}&page=${page - 1}`}>Previous</Link>}
                    {page < totalPages && <Link className="rounded-lg border bg-white px-3 py-2" href={`/admin/donations?benefit=${filter}&page=${page + 1}`}>Next</Link>}
                </div>
            </div>}
        </div>
    );
}
