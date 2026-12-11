export type QuickCauseIcon = "paw" | "graduation" | "soup" | "hand";

export interface QuickCauseOption {
  value: string;
  label: string;
  icon: QuickCauseIcon;
}

export interface QuickAmountOption {
  value: string;
  display: string;
  label: string;
  featured?: boolean;
}

export const QUICK_CAUSES: QuickCauseOption[] = [
  { value: "Gauseva Chara", label: "Surabhi Gauseva", icon: "paw" },
  { value: "Kanya Tech Kit", label: "Kanya Tech Shiksha", icon: "graduation" },
  { value: "Magh Mela Bhandara", label: "Mela Annakshetra", icon: "soup" },
  { value: "General Seva Corpus", label: "General Seva Corpus", icon: "hand" },
];

export const QUICK_AMOUNTS: QuickAmountOption[] = [
  { value: "501", display: "₹501", label: "Auspicious Offering" },
  { value: "1100", display: "₹1,100", label: "Monthly Chara Feed", featured: true },
  { value: "2500", display: "₹2,500", label: "Bhandara Day Seva" },
  { value: "5100", display: "₹5,100", label: "Full Laptop Sponsor" },
];

export const causeDescriptions: Record<string, Record<number, string>> = {
  "Gauseva Chara": {
    501: "Feeds 4 cows fresh nutritious green grass for 1 day.",
    1100: "Feeds 10 cows fresh green chara & jaggery for two full days, and covers basic veterinary antiseptic sprays.",
    2500: "Sponsors full day balanced diet & supplements for an entire recovery ward of 15 cows.",
    5100: "Provides specialized post-surgery physiotherapy & fodder for 3 injured cows for a month.",
  },
  "Kanya Tech Kit": {
    501: "Provides high-speed broadband and online course certification vouchers for 1 student.",
    1100: "Sponsors STEM laboratory access and digital stationery for 2 female students for 1 month.",
    2500: "Sponsors a complete refurbished tablet with coding environments pre-loaded for offline study.",
    5100: "Sponsors a dedicated refurbished laptop for a village daughter entering higher tech studies.",
  },
  "Magh Mela Bhandara": {
    501: "Feeds 35 hungry pilgrims and sadhus hot sanctified khichdi and pickle.",
    1100: "Feeds 80 pilgrims fresh nutritious poori, subji, and sweet kheer.",
    2500: "Sponsors breakfast and tea prasad for an entire morning gathering of 250 pilgrims.",
    5100: "Sponsors 500 complete meals including desi ghee preparations during auspicious snan days.",
  },
  "General Seva Corpus": {
    501: "Deployed where urgency is greatest across healthcare, education, or animal rescue.",
    1100: "Supports day-to-day electricity, solar maintenance, and clean drinking water filtration.",
    2500: "Funds emergency medical dispatch and hospital triage kits for destitute patients.",
    5100: "Bolsters the permanent endowment fund for rural infrastructure development.",
  },
};

export function getQuickImpactDescription(
  cause: string,
  numericAmount: number,
  formattedAmount: string,
): string {
  return (
    causeDescriptions[cause]?.[numericAmount] ||
    `Your sacred contribution of ₹${formattedAmount} empowers ${cause} directly. You can choose an 80G receipt at checkout.`
  );
}
