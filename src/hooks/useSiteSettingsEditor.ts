"use client";

import { useEffect, useState } from "react";
import { loadAllSiteSettings, saveAllSiteSettings } from "@/logic/cms-settings-client";

/** Load and save full site-settings state for secondary CMS editors. */
export function useSiteSettingsEditor(
  successMessage: string,
  saveOptions?: {
    useServerError?: boolean;
    errorMessage?: string;
    catchMessage?: string;
  },
) {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadAllSiteSettings()
      .then((data) => { if (data) setSettings(data); })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveAllSiteSettings(settings, successMessage, saveOptions);
    } finally {
      setSaving(false);
    }
  };

  return { settings, loading, saving, handleChange, handleSave };
}
