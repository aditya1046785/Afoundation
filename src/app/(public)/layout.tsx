import { ImagePreload } from "@/components/ui/image-preload";
import { EventPopup } from "@/components/public/EventPopup";
import { AnnouncementBar } from "@/components/public/AnnouncementBar";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { WhatsAppFloatButton } from "@/components/public/WhatsAppFloatButton";
import { InteriorMotion } from "@/components/public/InteriorMotion";
import { getPublicLayoutData } from "@/logic/events";

export const revalidate = 60;

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
    const { events, displaySettings } = await getPublicLayoutData();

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
