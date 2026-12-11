import Link from "next/link";
import { Award, CreditCard, Heart } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReferralLinkCard } from "@/components/member/ReferralLinkCard";

type MemberActivityProps = {
  memberId: string;
  donateLink: string;
  registerLink: string;
  donations: Array<{
    id: string;
    purpose: string | null;
    receiptNumber: string;
    paidAt: Date | null;
    amount: number;
  }>;
  certificates: Array<{
    id: string;
    title: string;
    certificateNo: string;
    issueDate: Date;
    type: string;
  }>;
};

export function MemberDashboardActivity({
  memberId,
  donateLink,
  registerLink,
  donations,
  certificates,
}: MemberActivityProps) {
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ReferralLinkCard
          referralCode={memberId}
          referralLink={donateLink}
          title="Donation Referral Link"
          subtitle="Donation Link"
          note="Anyone using this link will land on the donation page and the payment will be tracked under your referral."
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {donations.length > 0 && (
            <Card className="bg-white/70 backdrop-blur-md rounded-3xl border border-white shadow-lg shadow-brand-neutral-200/20 overflow-hidden">
              <CardHeader className="pb-4 border-b border-brand-neutral-100/50 bg-white/40 flex-row items-center justify-between">
                <CardTitle className="text-[15px] font-bold text-brand-neutral-800 uppercase tracking-widest flex items-center gap-3">
                  <Heart className="w-5 h-5 text-amber-600" strokeWidth={1.5} />
                  Recent Donations
                </CardTitle>
                <Link href="/member/donations">
                  <Button variant="ghost" size="sm" className="text-amber-700 hover:bg-amber-50 hover:text-amber-800 font-bold uppercase tracking-wider text-[10px] rounded-xl">View All</Button>
                </Link>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-brand-neutral-100/60">
                  {donations.map((donation) => (
                    <div key={donation.id} className="flex justify-between items-center p-5 hover:bg-white/40 transition-colors">
                      <div>
                        <p className="text-[15px] font-bold text-brand-neutral-800">{donation.purpose || "General Fund"}</p>
                        <p className="text-xs font-medium text-brand-neutral-400 mt-0.5 tracking-wide">{donation.receiptNumber} <span className="text-amber-500/50 mx-1">•</span> {donation.paidAt ? formatDate(donation.paidAt) : ""}</p>
                      </div>
                      <p className="text-lg font-bold text-emerald-600 tracking-tight">{formatCurrency(donation.amount)}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {certificates.length > 0 && (
            <Card className="bg-white/70 backdrop-blur-md rounded-3xl border border-white shadow-lg shadow-brand-neutral-200/20 overflow-hidden">
              <CardHeader className="pb-4 border-b border-brand-neutral-100/50 bg-white/40 flex-row items-center justify-between">
                <CardTitle className="text-[15px] font-bold text-brand-neutral-800 uppercase tracking-widest flex items-center gap-3">
                  <Award className="w-5 h-5 text-amber-600" strokeWidth={1.5} />
                  My Certificates
                </CardTitle>
                <Link href="/member/certificates">
                  <Button variant="ghost" size="sm" className="text-amber-700 hover:bg-amber-50 hover:text-amber-800 font-bold uppercase tracking-wider text-[10px] rounded-xl">View All</Button>
                </Link>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-brand-neutral-100/60">
                  {certificates.map((cert) => (
                    <div key={cert.id} className="flex justify-between items-center p-5 hover:bg-white/40 transition-colors">
                      <div>
                        <p className="text-[15px] font-bold text-brand-neutral-800">{cert.title}</p>
                        <p className="text-xs font-medium text-brand-neutral-400 mt-0.5 tracking-wide">{cert.certificateNo} <span className="text-amber-500/50 mx-1">•</span> {formatDate(cert.issueDate)}</p>
                      </div>
                      <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700 rounded-lg px-2.5 py-0.5 font-bold uppercase text-[9px] tracking-wider">{cert.type}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Link href={donateLink} className="block">
            <div className="bg-linear-to-br from-amber-500 to-amber-600 rounded-[2rem] p-8 text-white cursor-pointer shadow-lg shadow-amber-500/20 hover:shadow-xl hover:shadow-amber-500/30 transition-all hover:-translate-y-1 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-2xl -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-700" />
              <Heart className="w-10 h-10 text-white mb-4 relative z-10" strokeWidth={1.5} />
              <p className="font-serif text-2xl font-bold mb-1 relative z-10">Donate Now</p>
              <p className="text-sm text-amber-100 font-medium relative z-10">Support our mission</p>
            </div>
          </Link>
          <Link href="/member/id-card" className="block">
            <div className="bg-linear-to-br from-brand-neutral-800 to-brand-neutral-900 rounded-[2rem] p-8 text-white cursor-pointer shadow-lg shadow-brand-neutral-900/20 hover:shadow-xl hover:shadow-brand-neutral-900/30 transition-all hover:-translate-y-1 relative overflow-hidden group border border-brand-neutral-700">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/20 rounded-full blur-2xl -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-700" />
              <CreditCard className="w-10 h-10 text-amber-500 mb-4 relative z-10" strokeWidth={1.5} />
              <p className="font-serif text-2xl font-bold mb-1 relative z-10">My ID Card</p>
              <p className="text-sm text-brand-neutral-400 font-medium relative z-10">Download or view</p>
            </div>
          </Link>
        </div>
      </div>
    </>
  );
}
