import { formatCurrency } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { HandCoins, Link2, Users } from "lucide-react";

interface AdminReferralStatsCardsProps {
  totalReferredAmount: number;
  totalReferredPayments: number;
  successfulReferrersCount: number;
  totalMemberReferrals: number;
  uniqueMemberReferrers: number;
}

/** Summary metric cards for the admin referrals page. */
export function AdminReferralStatsCards(props: AdminReferralStatsCardsProps) {
  const items = [
    { value: formatCurrency(props.totalReferredAmount), label: "Completed Referral Amount", bg: "bg-emerald-50", icon: <HandCoins className="w-6 h-6 text-emerald-700" /> },
    { value: props.totalReferredPayments, label: "Completed Referral Payments", bg: "bg-blue-50", icon: <Link2 className="w-6 h-6 text-blue-700" /> },
    { value: props.successfulReferrersCount, label: "Members With Successful Referrals", bg: "bg-amber-50", icon: <Users className="w-6 h-6 text-amber-700" /> },
    { value: props.totalMemberReferrals, label: "Member Registrations via Referral", bg: "bg-violet-50", icon: <Users className="w-6 h-6 text-violet-700" /> },
    { value: props.uniqueMemberReferrers, label: "Unique Member Referrers", bg: "bg-fuchsia-50", icon: <Users className="w-6 h-6 text-fuchsia-700" /> },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((item) => (
        <Card key={item.label} className="border-0 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl ${item.bg} flex items-center justify-center`}>{item.icon}</div>
            <div>
              <p className="text-2xl font-bold text-brand-neutral-900">{item.value}</p>
              <p className="text-xs text-brand-neutral-500">{item.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
