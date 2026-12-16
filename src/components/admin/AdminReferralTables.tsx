import { formatCurrency, formatDate } from "@/lib/utils";
import { PAYMENT_STATUS_LABELS } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users } from "lucide-react";
import { ListExportButton } from "@/components/dashboard/ListExportButton";

function EmptyRow({ colSpan, message }: { colSpan: number; message: string }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="text-center text-brand-neutral-400 py-8">{message}</TableCell>
    </TableRow>
  );
}

/** Ranked table of completed referral donation totals per member. */
export function AdminReferralLeaderboardTable({ grouped, referrerMap }: {
  grouped: Array<{ referrerMemberId: string | null; _sum: { amount: number | null }; _count: { _all: number } }>;
  referrerMap: Map<string, { memberId: string; user: { name: string | null; email: string | null } }>;
}) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-0">
        <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-brand-neutral-800">Top Referring Members</p>
          <ListExportButton dataset="referrals_leaderboard" label="Export" />
        </div>
        <div className="overflow-x-auto"><Table>
        <TableHeader><TableRow className="bg-brand-neutral-50">
          <TableHead className="text-xs font-semibold">Referrer Member</TableHead>
          <TableHead className="text-xs font-semibold">Member Code</TableHead>
          <TableHead className="text-xs font-semibold">Completed Payments</TableHead>
          <TableHead className="text-xs font-semibold">Total Amount</TableHead>
        </TableRow></TableHeader>
        <TableBody>
          {grouped.length === 0 ? <EmptyRow colSpan={4} message="No completed referral donations yet." /> : grouped.map((row) => {
            const member = row.referrerMemberId ? referrerMap.get(row.referrerMemberId) : null;
            return (
              <TableRow key={row.referrerMemberId || "unknown"} className="hover:bg-brand-neutral-50">
                <TableCell><p className="text-sm font-medium text-brand-neutral-800">{member?.user.name || "Unknown"}</p><p className="text-xs text-brand-neutral-400">{member?.user.email || "-"}</p></TableCell>
                <TableCell><code className="text-xs bg-brand-neutral-100 px-2 py-0.5 rounded">{member?.memberId || "-"}</code></TableCell>
                <TableCell className="text-sm font-semibold text-brand-neutral-800">{row._count._all}</TableCell>
                <TableCell className="text-sm font-bold text-emerald-700">{formatCurrency(row._sum.amount || 0)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table></div></CardContent>
    </Card>
  );
}

/** Full-status ledger of referral-attributed donations. */
export function AdminReferralPaymentsTable({ details }: { details: Summary["details"] }) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-0">
        <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-brand-neutral-800">Referred Donation Payments</p>
          <ListExportButton dataset="referrals_payments" label="Export" />
        </div>
        <div className="overflow-x-auto"><Table>
        <TableHeader><TableRow className="bg-brand-neutral-50">
          <TableHead className="text-xs font-semibold">Receipt #</TableHead>
          <TableHead className="text-xs font-semibold">Referrer</TableHead>
          <TableHead className="text-xs font-semibold">Donor</TableHead>
          <TableHead className="text-xs font-semibold">Amount</TableHead>
          <TableHead className="text-xs font-semibold">Status</TableHead>
          <TableHead className="text-xs font-semibold">Date</TableHead>
        </TableRow></TableHeader>
        <TableBody>
          {details.length === 0 ? <EmptyRow colSpan={6} message="No referral payment records found." /> : details.map((row) => (
            <TableRow key={row.id} className="hover:bg-brand-neutral-50">
              <TableCell><code className="text-xs bg-brand-neutral-100 px-2 py-0.5 rounded">{row.receiptNumber}</code></TableCell>
              <TableCell><p className="text-sm font-medium text-brand-neutral-800">{row.referrerMember?.user.name || "Unknown"}</p><p className="text-xs text-brand-neutral-400">{row.referrerMember?.memberId || "-"}</p></TableCell>
              <TableCell><p className="text-sm font-medium text-brand-neutral-800">{row.donorName}</p><p className="text-xs text-brand-neutral-400">{row.donorEmail}</p></TableCell>
              <TableCell className="font-bold text-sm">{formatCurrency(row.amount)}</TableCell>
              <TableCell><Badge className={`text-xs border ${row.status === "COMPLETED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-orange-50 text-orange-700 border-orange-200"}`}>{PAYMENT_STATUS_LABELS[row.status as keyof typeof PAYMENT_STATUS_LABELS] || row.status}</Badge></TableCell>
              <TableCell className="text-xs text-brand-neutral-500">{formatDate(row.createdAt)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table></div></CardContent>
    </Card>
  );
}

/** Table of member registrations attributed to a referring member. */
export function AdminMemberReferralsTable({ memberReferrals }: { memberReferrals: Summary["memberReferrals"] }) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-0">
        <div className="px-5 pt-5 pb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2"><Users className="w-4 h-4 text-violet-700" /><p className="text-sm font-semibold text-brand-neutral-800">Member Registration Referral Details</p></div>
          <ListExportButton dataset="referrals_members" label="Export" />
        </div>
        <div className="overflow-x-auto"><Table>
          <TableHeader><TableRow className="bg-brand-neutral-50">
            <TableHead className="text-xs font-semibold">New Member</TableHead>
            <TableHead className="text-xs font-semibold">Member Code</TableHead>
            <TableHead className="text-xs font-semibold">Referred By</TableHead>
            <TableHead className="text-xs font-semibold">Status</TableHead>
            <TableHead className="text-xs font-semibold">Joined</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {memberReferrals.length === 0 ? <EmptyRow colSpan={5} message="No member referral registrations found yet." /> : memberReferrals.map((member) => (
              <TableRow key={member.id} className="hover:bg-brand-neutral-50">
                <TableCell><p className="text-sm font-medium text-brand-neutral-800">{member.user.name}</p><p className="text-xs text-brand-neutral-400">{member.user.email}</p></TableCell>
                <TableCell><code className="text-xs bg-brand-neutral-100 px-2 py-0.5 rounded">{member.memberId}</code></TableCell>
                <TableCell><p className="text-sm font-medium text-brand-neutral-800">{member.referredByMember?.user.name || "Unknown"}</p><p className="text-xs text-brand-neutral-400">{member.referredByMember?.memberId || "-"}</p></TableCell>
                <TableCell><Badge className={`text-xs border ${member.isApproved ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-orange-50 text-orange-700 border-orange-200"}`}>{member.isApproved ? "Approved" : "Pending"}</Badge></TableCell>
                <TableCell className="text-xs text-brand-neutral-500">{formatDate(member.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table></div>
      </CardContent>
    </Card>
  );
}

type Summary = NonNullable<Awaited<ReturnType<typeof import("@/logic/referral-screens").getAdminReferralsSummary>>>;
