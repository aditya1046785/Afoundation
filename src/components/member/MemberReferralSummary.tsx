import { formatCurrency } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { ReferralLinkCard } from "@/components/member/ReferralLinkCard";
import { HandCoins, Heart, Users } from "lucide-react";

/** Donation and member registration referral link cards. */
export function MemberReferralLinks({ memberId, referralLink, registerLink }: {
  memberId: string;
  referralLink: string;
  registerLink: string;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ReferralLinkCard
        referralCode={memberId}
        referralLink={referralLink}
        title="Donation Referral Link"
        subtitle="Donation Link"
        note="Anyone using this link will land directly on the donation page and the payment will be tracked under your referral."
        badgeLabel="Donation Code"
      />
      <ReferralLinkCard
        referralCode={memberId}
        referralLink={registerLink}
        title="Member Registration Link"
        subtitle="Member Invite"
        note="Share this link to invite new members. Their registration will be automatically linked to you."
        badgeLabel="Invite Code"
      />
    </div>
  );
}

/** Three summary metric cards for member referrals and completed totals. */
export function MemberReferralStats({ referredCount, selfCompletedAmount, referredCompletedAmount }: {
  referredCount: number;
  selfCompletedAmount: number;
  referredCompletedAmount: number;
}) {
  const items = [
    { value: referredCount, label: "Members Registered via You", bg: "bg-violet-50", icon: <Users className="w-6 h-6 text-violet-700" /> },
    { value: formatCurrency(selfCompletedAmount), label: "Your Own Completed Donations", bg: "bg-blue-50", icon: <Heart className="w-6 h-6 text-blue-700" /> },
    { value: formatCurrency(referredCompletedAmount), label: "Completed Donations via Your Referral", bg: "bg-emerald-50", icon: <HandCoins className="w-6 h-6 text-emerald-700" /> },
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

/** Card displaying the member who referred the current user, if any. */
export function MemberReferrerCard({ referredByMember }: {
  referredByMember: { memberId: string; user: { name: string | null; email: string | null } } | null;
}) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-5">
        <p className="text-sm font-semibold text-brand-neutral-800">Your Referrer</p>
        {referredByMember ? (
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <div>
              <p className="text-sm font-medium text-brand-neutral-700">{referredByMember.user.name || "Unknown"}</p>
              <p className="text-xs text-brand-neutral-400">{referredByMember.user.email || "-"}</p>
            </div>
            <code className="text-xs bg-brand-neutral-100 px-2 py-0.5 rounded">{referredByMember.memberId}</code>
          </div>
        ) : (
          <p className="text-sm text-brand-neutral-500 mt-3">No referrer assigned to your registration.</p>
        )}
      </CardContent>
    </Card>
  );
}
