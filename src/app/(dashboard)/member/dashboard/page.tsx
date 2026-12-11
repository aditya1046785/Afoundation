import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { APP_URL } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { MemberDashboardSummary } from "@/components/member/MemberDashboardSummary";
import { MemberDashboardActivity } from "@/components/member/MemberDashboardActivity";
import { getMemberDashboardSummary } from "@/logic/member-screens";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Member Dashboard | Nirashray Foundation" };

export default async function MemberDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const summary = await getMemberDashboardSummary(session.user.id);
  if (!summary) {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <h1 className="font-serif text-2xl font-bold text-brand-neutral-900 mb-3">No Membership Found</h1>
        <p className="text-brand-neutral-500 mb-6">Your account doesn&apos;t have a member profile yet.</p>
        <Link href="/"><Button>Go to Homepage</Button></Link>
      </div>
    );
  }

  const { member, totalDonatedAmount, certCount, hasActiveIdCard } = summary;
  const donateLink = `${APP_URL}/donate?ref=${encodeURIComponent(member.memberId)}`;
  const registerLink = `${APP_URL}/register?ref=${encodeURIComponent(member.memberId)}`;

  return (
    <div className="space-y-8 max-w-5xl mx-auto relative z-10 pb-10">
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-200 h-200 bg-amber-400/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/4 w-150 h-150 bg-blue-300/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <MemberDashboardSummary
        member={member}
        totalDonatedAmount={totalDonatedAmount}
        certCount={certCount}
        hasActiveIdCard={hasActiveIdCard}
      />
      <MemberDashboardActivity
        memberId={member.memberId}
        donateLink={donateLink}
        registerLink={registerLink}
        donations={member.donations}
        certificates={member.certificates}
      />
    </div>
  );
}
