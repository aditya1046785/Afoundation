import { formatCurrency, formatDate } from "@/lib/utils";
import { PAYMENT_STATUS_LABELS } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link2, Users } from "lucide-react";

function EmptyRow({ colSpan, message }: { colSpan: number; message: string }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="text-center text-brand-neutral-400 py-8">{message}</TableCell>
    </TableRow>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <Badge className={`text-xs border ${status === "COMPLETED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-orange-50 text-orange-700 border-orange-200"}`}>
      {PAYMENT_STATUS_LABELS[status as keyof typeof PAYMENT_STATUS_LABELS] || status}
    </Badge>
  );
}

/** Table of members registered through the current member's invite link. */
export function MemberReferredMembersTable({ referredMembers }: { referredMembers: Summary["member"]["referredMembers"] }) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-0">
        <div className="px-5 pt-5 pb-2 flex items-center gap-2"><Users className="w-4 h-4 text-violet-700" /><p className="text-sm font-semibold text-brand-neutral-800">Members Registered Through Your Link</p></div>
        <div className="overflow-x-auto"><Table>
          <TableHeader><TableRow className="bg-brand-neutral-50">
            <TableHead className="text-xs font-semibold">Member Name</TableHead>
            <TableHead className="text-xs font-semibold">Member Code</TableHead>
            <TableHead className="text-xs font-semibold">Email</TableHead>
            <TableHead className="text-xs font-semibold">Status</TableHead>
            <TableHead className="text-xs font-semibold">Joined</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {referredMembers.length === 0 ? <EmptyRow colSpan={5} message="No member registrations yet via your referral. Share your registration link to start." /> : referredMembers.map((referred) => (
              <TableRow key={referred.id} className="hover:bg-brand-neutral-50">
                <TableCell><p className="text-sm font-medium text-brand-neutral-800">{referred.user.name}</p><p className="text-xs text-brand-neutral-400">Referred by you</p></TableCell>
                <TableCell><code className="text-xs bg-brand-neutral-100 px-2 py-0.5 rounded">{referred.memberId}</code></TableCell>
                <TableCell><p className="text-sm text-brand-neutral-700">{referred.user.email}</p></TableCell>
                <TableCell><Badge className={`text-xs border ${referred.isApproved ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-orange-50 text-orange-700 border-orange-200"}`}>{referred.isApproved ? "Approved" : "Pending"}</Badge></TableCell>
                <TableCell className="text-xs text-brand-neutral-500">{formatDate(referred.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table></div>
      </CardContent>
    </Card>
  );
}

/** Table of the member's own donations across all statuses. */
export function MemberSelfDonationsTable({ selfDonations }: { selfDonations: Summary["selfDonations"] }) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-0"><div className="overflow-x-auto"><Table>
        <TableHeader><TableRow className="bg-brand-neutral-50">
          <TableHead className="text-xs font-semibold">Receipt #</TableHead>
          <TableHead className="text-xs font-semibold">Amount</TableHead>
          <TableHead className="text-xs font-semibold">Status</TableHead>
          <TableHead className="text-xs font-semibold">Date</TableHead>
        </TableRow></TableHeader>
        <TableBody>
          {selfDonations.length === 0 ? <EmptyRow colSpan={4} message="No self donations found." /> : selfDonations.map((d) => (
            <TableRow key={d.id} className="hover:bg-brand-neutral-50">
              <TableCell><code className="text-xs bg-brand-neutral-100 px-2 py-0.5 rounded">{d.receiptNumber}</code></TableCell>
              <TableCell className="font-bold text-sm">{formatCurrency(d.amount)}</TableCell>
              <TableCell><StatusBadge status={d.status} /></TableCell>
              <TableCell className="text-xs text-brand-neutral-500">{formatDate(d.createdAt)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table></div></CardContent>
    </Card>
  );
}

/** Table of donations attributed to the member's referral link across all statuses. */
export function MemberReferredDonationsTable({ referredDonations }: { referredDonations: Summary["referredDonations"] }) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-0">
        <div className="px-5 pt-5 pb-2 flex items-center gap-2"><Link2 className="w-4 h-4 text-emerald-700" /><p className="text-sm font-semibold text-brand-neutral-800">Payments via Your Referral Link</p></div>
        <div className="overflow-x-auto"><Table>
          <TableHeader><TableRow className="bg-brand-neutral-50">
            <TableHead className="text-xs font-semibold">Receipt #</TableHead>
            <TableHead className="text-xs font-semibold">Donor</TableHead>
            <TableHead className="text-xs font-semibold">Amount</TableHead>
            <TableHead className="text-xs font-semibold">Status</TableHead>
            <TableHead className="text-xs font-semibold">Date</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {referredDonations.length === 0 ? <EmptyRow colSpan={5} message="No referral donations yet. Share your link to start." /> : referredDonations.map((d) => (
              <TableRow key={d.id} className="hover:bg-brand-neutral-50">
                <TableCell><code className="text-xs bg-brand-neutral-100 px-2 py-0.5 rounded">{d.receiptNumber}</code></TableCell>
                <TableCell><p className="text-sm font-medium text-brand-neutral-800">{d.donorName}</p><p className="text-xs text-brand-neutral-400">{d.donorEmail}</p></TableCell>
                <TableCell className="font-bold text-sm">{formatCurrency(d.amount)}</TableCell>
                <TableCell><StatusBadge status={d.status} /></TableCell>
                <TableCell className="text-xs text-brand-neutral-500">{formatDate(d.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table></div>
      </CardContent>
    </Card>
  );
}

type Summary = NonNullable<Awaited<ReturnType<typeof import("@/logic/referral-screens").getMemberReferralsSummary>>>;
