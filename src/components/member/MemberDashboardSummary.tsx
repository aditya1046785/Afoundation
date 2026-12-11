import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Award, CreditCard, Clock, CheckCircle, Users } from "lucide-react";

type MemberSummaryProps = {
  member: {
    memberId: string;
    isApproved: boolean;
    user: { name: string | null };
    referredByMember: { memberId: string; user: { name: string | null; email: string | null } } | null;
    referredMembers: Array<{
      id: string;
      memberId: string;
      isApproved: boolean;
      createdAt: Date;
      user: { name: string | null; email: string | null };
    }>;
  };
  totalDonatedAmount: number;
  certCount: number;
  hasActiveIdCard: boolean;
};

export function MemberDashboardSummary({
  member,
  totalDonatedAmount,
  certCount,
  hasActiveIdCard,
}: MemberSummaryProps) {
  const stats = [
    { label: "Total Donated", value: formatCurrency(totalDonatedAmount), icon: Heart, color: "text-rose-600 bg-rose-50 border-rose-100" },
    { label: "Certificates", value: certCount, icon: Award, color: "text-emerald-700 bg-emerald-50 border-emerald-100" },
    { label: "ID Card Status", value: hasActiveIdCard ? "Active" : "Not Issued", icon: CreditCard, color: "text-blue-700 bg-blue-50 border-blue-100" },
    { label: "Members Referred", value: member.referredMembers.length, icon: Users, color: "text-violet-700 bg-violet-50 border-violet-100" },
  ];

  return (
    <>
      <div className="relative overflow-hidden bg-brand-neutral-900 rounded-[2rem] p-8 sm:p-10 text-white shadow-xl shadow-brand-neutral-900/10 border border-brand-neutral-800">
        <div className="absolute top-0 right-0 -translate-y-1/3 translate-x-1/3 w-125 h-125 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <p className="text-amber-400 font-bold uppercase tracking-widest text-xs mb-2">Welcome back,</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight mb-4">{member.user.name}</h1>
          <div className="flex flex-wrap items-center gap-3">
            <code className="bg-brand-neutral-800/80 px-3 py-1.5 rounded-lg text-brand-neutral-300 font-medium text-sm border border-brand-neutral-700">{member.memberId}</code>
            <span className="text-brand-neutral-600 hidden sm:inline">•</span>
            <Badge className={`${member.isApproved ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-orange-500/20 text-orange-400 border-orange-500/30"} px-3 py-1.5 rounded-lg uppercase tracking-wider text-[10px] font-bold border`}>
              {member.isApproved ? (
                <><CheckCircle className="w-3.5 h-3.5 mr-1.5" /> Approved</>
              ) : (
                <><Clock className="w-3.5 h-3.5 mr-1.5" /> Pending Approval</>
              )}
            </Badge>
          </div>
          {!member.isApproved && (
            <p className="text-brand-neutral-400 text-sm mt-4 font-medium max-w-md">
              Your membership application is currently under review. We will notify you via email once it has been processed.
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const [iconColor, bgColor, borderColor] = stat.color.split(" ");
          return (
            <Card key={stat.label} className="bg-white/70 backdrop-blur-md rounded-3xl border border-white shadow-lg shadow-brand-neutral-200/20 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
              <CardContent className="p-6">
                <div className="flex items-center gap-5">
                  <div className={`w-14 h-14 rounded-2xl ${bgColor} border ${borderColor} flex items-center justify-center shadow-inner`}>
                    <Icon className={`w-6 h-6 ${iconColor}`} strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-brand-neutral-800 tracking-tight">{stat.value}</p>
                    <p className="text-[11px] uppercase tracking-widest font-bold text-brand-neutral-400 mt-1">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white/70 backdrop-blur-md rounded-3xl border border-white shadow-lg shadow-brand-neutral-200/20 overflow-hidden">
          <CardHeader className="pb-4 border-b border-brand-neutral-100/50 bg-white/40">
            <CardTitle className="text-[15px] font-bold text-brand-neutral-800 uppercase tracking-widest flex items-center gap-3">
              <Users className="w-5 h-5 text-amber-600" strokeWidth={1.5} />
              My Referrer
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-2">
            {member.referredByMember ? (
              <>
                <p className="text-base font-bold text-brand-neutral-800">{member.referredByMember.user.name || "Unknown"}</p>
                <p className="text-sm text-brand-neutral-500">{member.referredByMember.user.email || "-"}</p>
                <code className="inline-block text-xs bg-brand-neutral-100 px-2 py-0.5 rounded mt-2">{member.referredByMember.memberId}</code>
              </>
            ) : (
              <p className="text-sm text-brand-neutral-500">No member referral was used for your registration.</p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white/70 backdrop-blur-md rounded-3xl border border-white shadow-lg shadow-brand-neutral-200/20 overflow-hidden">
          <CardHeader className="pb-4 border-b border-brand-neutral-100/50 bg-white/40">
            <CardTitle className="text-[15px] font-bold text-brand-neutral-800 uppercase tracking-widest flex items-center gap-3">
              <Users className="w-5 h-5 text-emerald-600" strokeWidth={1.5} />
              Members You Referred
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-brand-neutral-100/60">
              {member.referredMembers.length === 0 ? (
                <p className="text-sm font-medium text-brand-neutral-400 text-center py-8">No member registrations yet via your referral.</p>
              ) : (
                member.referredMembers.map((referred) => (
                  <div key={referred.id} className="flex items-center justify-between p-5 hover:bg-white/40 transition-colors">
                    <div>
                      <p className="text-[15px] font-bold text-brand-neutral-800">{referred.user.name}</p>
                      <p className="text-xs font-medium text-brand-neutral-400 mt-0.5 tracking-wide">{referred.memberId} <span className="text-amber-500/50 mx-1">•</span> {referred.user.email}</p>
                    </div>
                    <div className="text-right flex flex-col items-end gap-1.5">
                      <Badge
                        variant="outline"
                        className={referred.isApproved
                          ? "text-emerald-700 border-emerald-200 bg-emerald-50 rounded-lg px-2.5 py-0.5 font-bold uppercase text-[9px] tracking-wider"
                          : "text-orange-700 border-orange-200 bg-orange-50 rounded-lg px-2.5 py-0.5 font-bold uppercase text-[9px] tracking-wider"}
                      >
                        {referred.isApproved ? "Approved" : "Pending"}
                      </Badge>
                      <p className="text-[10px] font-bold text-brand-neutral-300 uppercase tracking-widest">{formatDate(referred.createdAt)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
