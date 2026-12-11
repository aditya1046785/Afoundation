"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { teamMemberSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Save, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { EMPTY_TEAM_FORM, type TeamFormData } from "@/logic/gallery-team-forms";
import {
  TeamBasicInfoCard,
  TeamBioCard,
  TeamPortraitCard,
  TeamSocialAndOrderCards,
} from "@/components/dashboard/TeamMemberFormSections";

export default function NewTeamMemberPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, setValue, watch, control, formState: { errors } } = useForm<TeamFormData>({
    resolver: zodResolver(teamMemberSchema) as any,
    defaultValues: EMPTY_TEAM_FORM,
  });

  const category = watch("category");
  const photo = watch("photo");

  const onSubmit = async (data: TeamFormData) => {
    setSaving(true);
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.success) {
        toast.success("Team member added successfully! 🎉");
        router.push("/admin/team");
      } else {
        toast.error(result.error || "Failed to add team member.");
      }
    } catch {
      toast.error("An error occurred while saving.");
    } finally { setSaving(false); }
  };

  return (
    <div className="min-h-screen bg-[#fcf9f4] relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] mix-blend-multiply" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }} />
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-[800px] h-[800px] bg-amber-400/10 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/4 w-[600px] h-[600px] bg-blue-300/10 rounded-full blur-3xl pointer-events-none z-0" />

      <div className="sticky top-0 z-30 bg-white/70 backdrop-blur-xl border-b border-amber-900/10 shadow-sm">
        <div className="max-w-screen-2xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Button variant="ghost" size="sm" onClick={() => router.push("/admin/team")} className="text-amber-800/60 hover:text-amber-900 hover:bg-amber-100/50 flex-shrink-0 -ml-2 rounded-xl transition-colors">
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
            </Button>
            <div className="w-px h-6 bg-amber-900/10 flex-shrink-0" />
            <div className="flex items-center gap-2.5 min-w-0">
              <Users className="w-4 h-4 text-amber-600 flex-shrink-0" strokeWidth={2} />
              <span className="text-[15px] font-bold text-brand-neutral-800 tracking-tight truncate font-serif">Add Team Member</span>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <Badge className="hidden sm:flex text-[10px] uppercase tracking-widest font-bold px-3 py-1.5 border shadow-sm bg-amber-50 text-amber-700 border-amber-200">{category}</Badge>
            <Button size="sm" onClick={handleSubmit(onSubmit)} disabled={saving} className="h-9 px-5 text-xs bg-amber-700 hover:bg-amber-800 text-white rounded-xl shadow-md shadow-amber-900/10 transition-all font-semibold tracking-wide">
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <><Save className="w-3.5 h-3.5 mr-1.5" />Save Member</>}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-6 py-10 relative z-10">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col xl:flex-row gap-10">
          <div className="flex-1 min-w-0 space-y-8">
            <TeamBasicInfoCard register={register} control={control} errors={errors} />
            <TeamBioCard register={register} />
          </div>
          <div className="w-full xl:w-[400px] flex-shrink-0 space-y-6">
            <TeamPortraitCard photo={photo} saving={saving} register={register} setValue={setValue} />
            <TeamSocialAndOrderCards register={register} />
          </div>
        </form>
      </div>
    </div>
  );
}
