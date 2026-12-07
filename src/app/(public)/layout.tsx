import { EventPopup } from "@/components/public/EventPopup";
import { AnnouncementBar } from "@/components/public/AnnouncementBar";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { WhatsAppFloatButton } from "@/components/public/WhatsAppFloatButton";
import { getAllSiteSettings } from "@/lib/site-settings";

export const revalidate = 60;

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
    const settings = await getAllSiteSettings();

    const displaySettings = Object.fromEntries(Object.entries(settings).filter(([key]) => /^(navbar_|footer_|site_name$|contact_|address_|facebook_url$|instagram_url$|twitter_url$|linkedin_url$|youtube_url$|registration_number$|whatsapp_number$)/.test(key)));

    return (
        <div className="flex flex-col min-h-screen">
            <AnnouncementBar />
            <Navbar settings={displaySettings} />
            <main className="flex-1">{children}</main>
            <Footer settings={displaySettings} />
            <WhatsAppFloatButton />
            <EventPopup />
        </div>
    );
}
