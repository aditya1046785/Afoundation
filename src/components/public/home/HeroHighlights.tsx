import {
  BadgeCheck,
  GraduationCap,
  Landmark,
  PawPrint,
  ShieldCheck,
  Soup,
} from "lucide-react";

const ACCREDITATIONS = [
  { label: "Income Tax 80G Certified (50% Tax Relief)", icon: "badge" as const, color: "text-[#ab3600]" },
  { label: "NITI Aayog Darpan: REG/2025/0559454", icon: "landmark" as const, color: "text-[#023727]" },
  { label: "100% Audited Seva Ledger", icon: "shield" as const, color: "text-[#023727]" },
];

const TRUST_PILLARS = [
  { title: "80G Tax Exemption", subtitle: "50% Tax Deductible", bg: "bg-[#ffdbcf]/50", icon: "badge" as const, color: "text-[#ab3600]" },
  { title: "Girls Vidyapeeth", subtitle: "Free Tech & Coding", bg: "bg-[#ffdbcf]/50", icon: "graduation" as const, color: "text-[#ab3600]" },
  { title: "Surabhi Gaushala", subtitle: "Rescued & Medical Care", bg: "bg-[#023727]/10", icon: "paw" as const, color: "text-[#023727]" },
  { title: "Magh Mela Bhandara", subtitle: "24/7 Annakshetra Seva", bg: "bg-[#ffdea6]/60", icon: "soup" as const, color: "text-[#402c00]" },
];

export function HeroAccreditations() {
  return (
    <div className="flex flex-wrap items-center justify-start gap-3 md:gap-4 mb-6">
      {ACCREDITATIONS.map((item) => (
        <div
          key={item.label}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[12px] bg-[#ffffff] border border-[#c0c8c3]/60 text-[#1c1c19] shadow-sm text-[11px] leading-[14px] tracking-[0.06em] font-semibold"
        >
          {item.icon === "badge" && <BadgeCheck aria-hidden="true" className={`shrink-0 size-[17px] ${item.color}`} />}
          {item.icon === "landmark" && <Landmark aria-hidden="true" className={`shrink-0 size-[17px] ${item.color}`} />}
          {item.icon === "shield" && <ShieldCheck aria-hidden="true" className={`shrink-0 size-[17px] ${item.color}`} />}
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export function HeroTrustPillars() {
  return (
    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 xl:grid-cols-4 gap-3 w-full">
      {TRUST_PILLARS.map((pillar) => (
        <div
          key={pillar.title}
          className="bg-[#ffffff] p-3.5 rounded-[8px] border border-[#c0c8c3]/60 shadow-sm flex items-center gap-3"
        >
          <div className={`w-11 h-11 rounded-[4px] ${pillar.bg} flex items-center justify-center shrink-0`}>
            {pillar.icon === "badge" && <BadgeCheck aria-hidden="true" className={`shrink-0 size-[22px] ${pillar.color}`} />}
            {pillar.icon === "graduation" && <GraduationCap aria-hidden="true" className={`shrink-0 size-[22px] ${pillar.color}`} />}
            {pillar.icon === "paw" && <PawPrint aria-hidden="true" className={`shrink-0 size-[22px] ${pillar.color}`} />}
            {pillar.icon === "soup" && <Soup aria-hidden="true" className={`shrink-0 size-[22px] ${pillar.color}`} />}
          </div>
          <div className="min-w-0">
            <div className="text-xs leading-4 tracking-[0.04em] text-[#023727] font-bold leading-snug">
              {pillar.title}
            </div>
            <div className="text-[12px] text-[#414944] font-medium">
              {pillar.subtitle}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
