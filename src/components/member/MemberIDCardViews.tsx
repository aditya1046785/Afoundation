import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, Loader2, QrCode } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { MemberIDCardItem, MemberIDCardProfile } from "@/hooks/useMemberIDCard";

/** Side info panel for a member's issued digital ID card. */
export function MemberIDCardAboutPanel({
  profile,
  idCard,
}: {
  profile: MemberIDCardProfile;
  idCard: MemberIDCardItem;
}) {
  const rows = [
    ["Member ID", profile.memberId],
    ["Card No", idCard.cardNumber],
    ["Valid Until", formatDate(new Date(idCard.expiryDate))],
    ["Type", profile.membershipType],
  ];

  return (
    <div className="w-full xl:w-[270px] shrink-0">
      <Card className="bg-white/70 backdrop-blur-md rounded-3xl border border-white shadow-lg sticky top-32">
        <CardHeader className="pb-4 border-b border-slate-100/50 bg-white/40">
          <CardTitle className="text-[14px] font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2">
            <QrCode className="w-4 h-4 text-amber-600" /> About ID Card
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <ul className="text-sm text-slate-600 space-y-3">
            {[
              "Proof of membership with Nirashray Foundation.",
              "QR code verifies membership status instantly.",
              "PDF contains both front and back on one page.",
            ].map((t) => (
              <li key={t} className="flex gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                <p>{t}</p>
              </li>
            ))}
          </ul>
          <div className="mt-5 pt-5 border-t border-slate-100 space-y-2.5">
            {rows.map(([l, v]) => (
              <div key={l} className="flex justify-between text-xs">
                <span className="text-slate-500 font-semibold uppercase tracking-wide">{l}</span>
                <span className="text-slate-800 font-bold">{v}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/** Empty state shown when a member has no issued ID card yet. */
export function MemberIDCardEmptyState({
  isApproved,
  generating,
  onGenerate,
}: {
  isApproved: boolean;
  generating: boolean;
  onGenerate: () => void;
}) {
  return (
    <Card className="bg-white/70 backdrop-blur-md rounded-3xl border border-white shadow-lg">
      <CardContent className="py-20 flex flex-col items-center text-center">
        <div className="w-24 h-24 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mb-6">
          <CreditCard className="w-10 h-10 text-slate-300" strokeWidth={1.5} />
        </div>
        <h3 className="font-serif text-2xl font-bold text-slate-800 mb-2">No ID Card Generated</h3>
        <p className="text-slate-500 mb-8 max-w-sm">
          You haven&apos;t generated your digital member identity card yet.
        </p>
        {isApproved ? (
          <Button onClick={onGenerate} disabled={generating} className="bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold h-12 px-8">
            {generating ? <><Loader2 className="w-5 h-5 mr-3 animate-spin" />Generating...</> : <><CreditCard className="w-5 h-5 mr-3" />Generate ID Card</>}
          </Button>
        ) : (
          <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4 max-w-sm">
            <p className="text-[11px] font-bold text-orange-700 uppercase tracking-widest">Pending Approval</p>
            <p className="text-sm text-orange-600 mt-1">
              Your membership must be approved before generating an ID card.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
