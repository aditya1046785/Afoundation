import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PAYMENT_STATUS_LABELS } from "@/lib/constants";
import { getMemberDonationsPageData } from "@/logic/member-screens";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My Donations | Member Dashboard" };

export default async function MemberDonationsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const data = await getMemberDonationsPageData(session.user.id);
  if (!data) redirect("/member/dashboard");

  const { donations, totalDonatedAmount } = data;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-brand-neutral-900">My Donations</h1>
          <p className="text-brand-neutral-500 text-sm mt-1">Your complete donation history</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-emerald-700">{formatCurrency(totalDonatedAmount)}</p>
          <p className="text-xs text-brand-neutral-500">Total Donated</p>
        </div>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-brand-neutral-50">
                  <TableHead className="text-xs font-semibold">Receipt #</TableHead>
                  <TableHead className="text-xs font-semibold">Amount</TableHead>
                  <TableHead className="text-xs font-semibold">Purpose</TableHead>
                  <TableHead className="text-xs font-semibold">Status</TableHead>
                  <TableHead className="text-xs font-semibold">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {donations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-brand-neutral-400 py-10">No donations yet. Make your first donation today!</TableCell>
                  </TableRow>
                ) : (
                  donations.map((d) => (
                    <TableRow key={d.id} className="hover:bg-brand-neutral-50">
                      <TableCell><code className="text-xs bg-brand-neutral-100 px-2 py-0.5 rounded">{d.receiptNumber}</code></TableCell>
                      <TableCell className="font-bold text-sm">{formatCurrency(d.amount)}</TableCell>
                      <TableCell className="text-sm text-brand-neutral-500">{d.purpose || "General Fund"}</TableCell>
                      <TableCell>
                        <Badge className={`text-xs border ${d.status === "COMPLETED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-orange-50 text-orange-700 border-orange-200"}`}>
                          {PAYMENT_STATUS_LABELS[d.status as keyof typeof PAYMENT_STATUS_LABELS] || d.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-brand-neutral-500">{formatDate(d.createdAt)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
