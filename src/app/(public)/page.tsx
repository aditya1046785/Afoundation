export const revalidate = 60;
import { PARTNERS_SETTING_KEY, parsePartners } from "@/lib/partners";
import { Metadata } from "next";
import { getAllSiteSettings } from "@/lib/site-settings";
import prisma from "@/lib/prisma";
import { HeroSection } from "@/components/public/home/HeroSection";
import { SacredPillarsSection } from "@/components/public/home/SacredPillarsSection";
import { PartnersSection } from "@/components/public/home/PartnersSection";
import { TeamPreview } from "@/components/public/home/TeamPreview";
import { TestimonialsSection } from "@/components/public/home/TestimonialsSection";
import { SevaInActionSection } from "@/components/public/home/SevaInActionSection";
import { QuickDonationSection } from "@/components/public/home/QuickDonationSection";
import { OnboardingSection } from "@/components/public/home/OnboardingSection";
import { EventsComplianceSection } from "@/components/public/home/EventsComplianceSection";

import { HomeMotion } from "@/components/public/home/HomeMotion";
import homeStyles from "@/components/public/home/HomeSections.module.css";

export const metadata: Metadata = {
    title: "Home | Nirashray Foundation",
    description: "Nirashray Foundation — Empowering Lives, Building Hope. Join us in making a difference through education, healthcare, and community development.",
};

export default async function HomePage() {
    const [settings, teamMembers, approvedPartners] = await Promise.all([
        getAllSiteSettings(),
        prisma.teamMember.findMany({
            where: { isVisible: true },
            orderBy: [{ displayOrder: "asc" }],
            take: 8,
        }),
        prisma.partnerApplication.findMany({ where: { status: "APPROVED" }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, src: true, href: true } }),
    ]);

    const displaySettings = Object.fromEntries(Object.entries(settings).filter(([key]) => /^(team_section_|testimonials_|testimonial[1-3]_)/.test(key)));

    return (
        <div className={`home-content ${homeStyles.stack}`}>
            <HomeMotion />
            <HeroSection />
            <SacredPillarsSection />
            <SevaInActionSection />
            <QuickDonationSection />
            <OnboardingSection />
            <EventsComplianceSection />
            {teamMembers.length > 0 && <TeamPreview settings={displaySettings} members={teamMembers} />}
            <PartnersSection partners={[...parsePartners(settings[PARTNERS_SETTING_KEY]), ...approvedPartners]} />
            <TestimonialsSection settings={displaySettings} />
        </div>
    );
}
