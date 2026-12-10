import { ImagePreload } from "@/components/ui/image-preload";
import prisma from "@/lib/prisma";
import { EventPopup } from "@/components/public/EventPopup";
import { AnnouncementBar } from "@/components/public/AnnouncementBar";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { WhatsAppFloatButton } from "@/components/public/WhatsAppFloatButton";
import { InteriorMotion } from "@/components/public/InteriorMotion";
import { getAllSiteSettings } from "@/lib/site-settings";

export const revalidate = 60;

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
    const [settings, activeEvents] = await Promise.all([
        getAllSiteSettings(),
        prisma.event.findMany({
            where: { isPublished: true, endDate: { gt: new Date() } },
            orderBy: { date: "asc" },
            select: { id: true, title: true, description: true, image: true, date: true, endDate: true, minimumDonation: true },
        }),
    ]);
    const events = activeEvents.map((event) => ({
        ...event,
        date: event.date.toISOString(),
        endDate: event.endDate!.toISOString(),
    }));

    const displaySettings = Object.fromEntries(Object.entries(settings).filter(([key]) => /^(navbar_|footer_|site_name$|contact_|address_|facebook_url$|instagram_url$|twitter_url$|linkedin_url$|youtube_url$|registration_number$|whatsapp_number$)/.test(key)));

    return (
        <div className="flex flex-col min-h-screen">
            {events[0]?.image && <ImagePreload src={events[0].image} sizes="(min-width: 768px) 364px, 100vw" />}
            <AnnouncementBar />
            <Navbar settings={displaySettings} />
            <main className="public-main flex-1">{children}</main>
            <InteriorMotion />
            <Footer settings={displaySettings} />
            <WhatsAppFloatButton />
            <EventPopup events={events} />
        </div>
    );
}
