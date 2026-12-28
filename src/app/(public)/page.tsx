export const revalidate = 60;
import { Metadata } from "next";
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
import { getHomepageData } from "@/logic/partners";
import { listHeroGalleryPhotos } from "@/logic/gallery";

export const metadata: Metadata = {
    title: "Home | Nirashray Foundation",
    description: "Nirashray Foundation — Empowering Lives, Building Hope. Join us in making a difference through education, healthcare, and community development.",
};

export default async function HomePage() {
    const [{ displaySettings, teamMembers, partners }, heroGalleryPhotos] = await Promise.all([
        getHomepageData(),
        listHeroGalleryPhotos(),
    ]);

    return (
        <div className={`home-content ${homeStyles.stack}`}>
            <HomeMotion />
            <HeroSection galleryPhotos={heroGalleryPhotos} />
            <SacredPillarsSection />
            <SevaInActionSection />
            <QuickDonationSection />
            <OnboardingSection />
            <EventsComplianceSection />
            {teamMembers.length > 0 && <TeamPreview settings={displaySettings} members={teamMembers} />}
            <PartnersSection partners={partners} />
            <TestimonialsSection settings={displaySettings} />
        </div>
    );
}
