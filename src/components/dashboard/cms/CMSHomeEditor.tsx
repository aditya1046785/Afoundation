"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { saveSiteSettingsSection } from "@/logic/cms-settings-client";
import { CMSHomeAboutTab, CMSHomeHeroTab, CMSHomeStatsTab } from "./CMSHomePrimaryTabs";
import {
  CMSHomeCausesTab,
  CMSHomeDonateCtaTab,
  CMSHomeSectionsTab,
  CMSHomeTestimonialsTab,
} from "./CMSHomeSecondaryTabs";

const HOME_TABS = ["hero", "stats", "about", "causes", "donate-cta", "testimonials", "sections"] as const;

export function CMSHomeEditor({ settings }: { settings: Record<string, string> }) {
  const [isSaving, setIsSaving] = useState(false);
  const { register, getValues, setValue } = useForm({ defaultValues: settings });

  const saveSection = async (sectionKeys: readonly string[]) => {
    setIsSaving(true);
    try {
      await saveSiteSettingsSection(sectionKeys, getValues(), {
        successMessage: "Changes saved successfully!",
        errorMessage: "Failed to save changes.",
        catchMessage: "An error occurred. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Tabs defaultValue="hero" className="space-y-4">
      <TabsList className="flex-wrap h-auto gap-1 bg-slate-100 p-1">
        {HOME_TABS.map((tab) => (
          <TabsTrigger key={tab} value={tab} className="capitalize text-xs">
            {tab.replace("-", " ")}
          </TabsTrigger>
        ))}
      </TabsList>
      <CMSHomeHeroTab register={register} setValue={setValue} isSaving={isSaving} onSave={saveSection} />
      <CMSHomeStatsTab register={register} isSaving={isSaving} onSave={saveSection} />
      <CMSHomeAboutTab register={register} setValue={setValue} isSaving={isSaving} onSave={saveSection} />
      <CMSHomeCausesTab register={register} isSaving={isSaving} onSave={saveSection} />
      <CMSHomeDonateCtaTab register={register} isSaving={isSaving} onSave={saveSection} />
      <CMSHomeTestimonialsTab register={register} setValue={setValue} isSaving={isSaving} onSave={saveSection} />
      <CMSHomeSectionsTab register={register} isSaving={isSaving} onSave={saveSection} />
    </Tabs>
  );
}
