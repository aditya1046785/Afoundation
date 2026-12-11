import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getMemberReferralsSummary } from "@/logic/referral-screens";
import {
  MemberReferralLinks,
  MemberReferralStats,
  MemberReferrerCard,
} from "@/components/member/MemberReferralSummary";
import {
  MemberReferredDonationsTable,
  MemberReferredMembersTable,
  MemberSelfDonationsTable,
} from "@/components/member/MemberReferralTables";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Referrals | Member Dashboard" };

export default async function MemberReferralsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const summary = await getMemberReferralsSummary(session.user.id);
  if (!summary) redirect("/member/dashboard");

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="font-serif text-2xl font-bold text-brand-neutral-900">My Referrals</h1>
        <p className="text-brand-neutral-500 text-sm mt-1">
          Track donations and member registrations connected to your referral links
        </p>
      </div>

      <MemberReferralLinks
        memberId={summary.member.memberId}
        referralLink={summary.referralLink}
        registerLink={summary.registerLink}
      />

      <MemberReferralStats
        referredCount={summary.member.referredMembers.length}
        selfCompletedAmount={summary.selfCompletedAmount}
        referredCompletedAmount={summary.referredCompletedAmount}
      />

      <MemberReferredMembersTable referredMembers={summary.member.referredMembers} />
      <MemberReferrerCard referredByMember={summary.member.referredByMember} />
      <MemberSelfDonationsTable selfDonations={summary.selfDonations} />
      <MemberReferredDonationsTable referredDonations={summary.referredDonations} />
    </div>
  );
}
