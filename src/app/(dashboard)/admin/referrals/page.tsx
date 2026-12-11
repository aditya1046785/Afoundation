import { Metadata } from "next";
import { getAdminReferralsSummary } from "@/logic/referral-screens";
import { AdminReferralStatsCards } from "@/components/admin/AdminReferralStatsCards";
import {
  AdminMemberReferralsTable,
  AdminReferralLeaderboardTable,
  AdminReferralPaymentsTable,
} from "@/components/admin/AdminReferralTables";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Referral Donations | Admin Dashboard" };

export default async function AdminReferralsPage() {
  const summary = await getAdminReferralsSummary();

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-serif text-2xl font-bold text-brand-neutral-900">Referral Donations</h1>
        <p className="text-brand-neutral-500 text-sm mt-1">
          See who referred whom and how much donation came through each member
        </p>
      </div>

      <AdminReferralStatsCards
        totalReferredAmount={summary.totalReferredAmount}
        totalReferredPayments={summary.totalReferredPayments}
        successfulReferrersCount={summary.grouped.length}
        totalMemberReferrals={summary.totalMemberReferrals}
        uniqueMemberReferrers={summary.uniqueMemberReferrers}
      />

      <AdminReferralLeaderboardTable grouped={summary.grouped} referrerMap={summary.referrerMap} />
      <AdminReferralPaymentsTable details={summary.details} />
      <AdminMemberReferralsTable memberReferrals={summary.memberReferrals} />
    </div>
  );
}
