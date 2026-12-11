export interface UpcomingCampItem {
  day: string;
  monthYear: string;
  dateBgClass: string;
  dateTextClass: string;
  badge: string;
  badgeClass: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
}

export interface ComplianceDocumentItem {
  title: string;
  subtitle: string;
  href: string;
  icon: "file" | "badge" | "shield" | "newspaper";
  iconColorClass: string;
}

export const UPCOMING_CAMPS: UpcomingCampItem[] = [
  {
    day: "14",
    monthYear: "Jan 2027",
    dateBgClass: "bg-[#023727]",
    dateTextClass: "text-[#ffffff]",
    badge: "Magh Mela Main Camp",
    badgeClass: "bg-[#ffdbcf]/50 text-[#ab3600]",
    title: "Makar Sankranti Mahabhandara Preparation Camp",
    description:
      "Triveni Sangam Parisar, Daraganj • 50 Volunteer Sevadaars required for prasad dispatch.",
    href: "/register",
    ctaLabel: "Join Shift",
  },
  {
    day: "28",
    monthYear: "Jan 2027",
    dateBgClass: "bg-[#ab3600]",
    dateTextClass: "text-[#ffffff]",
    badge: "Kanya Vidyapeeth",
    badgeClass: "bg-[#f0ede9] text-[#1c1c19]",
    title: "Annual Tech Convocation & 200 Laptop Distribution",
    description:
      "Kashi Vishwanath Parisar Auditorium • Chief Guest: Ministry of IT & Education.",
    href: "/events",
    ctaLabel: "Attend",
  },
  {
    day: "12",
    monthYear: "Feb 2027",
    dateBgClass: "bg-[#5c4100]",
    dateTextClass: "text-[#e2ab36]",
    badge: "Surabhi Gaushala",
    badgeClass: "bg-[#f0ede9] text-[#1c1c19]",
    title: "Gopashtami Maha Yajna & Special Veterinary Camp",
    description:
      "Seva Dham Gaushala, Prayagraj • Traditional cow worship, free cattle medicine drive.",
    href: "/donate?purpose=Gopashtami%20Maha%20Yajna",
    ctaLabel: "Sponsor Havan",
  },
];

export const COMPLIANCE_DOCUMENTS: ComplianceDocumentItem[] = [
  {
    title: "Annual Financial Audit Report FY 2023-24",
    subtitle: "Audited by M/s R.K. Agrawal & Co., Chartered Accountants",
    href: "/downloads",
    icon: "file",
    iconColorClass: "text-[#ab3600]",
  },
  {
    title: "Income Tax Form 10AC (80G Approval)",
    subtitle: "Perpetual Validity U/S 80G(5) of Income Tax Act 1961",
    href: "/downloads",
    icon: "badge",
    iconColorClass: "text-[#023727]",
  },
  {
    title: "DARPAN NITI Aayog Certificate",
    subtitle: "Unique Reg ID: UP/2025/0559454 Active Certification",
    href: "/downloads",
    icon: "shield",
    iconColorClass: "text-[#023727]",
  },
  {
    title: "CSR-1 Registration Document",
    subtitle: "Ministry of Corporate Affairs Govt of India (Eligible)",
    href: "/downloads",
    icon: "newspaper",
    iconColorClass: "text-[#ab3600]",
  },
];
