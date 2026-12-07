"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "@/components/ui/site-image";
import logo from "../../../public/logo.png";
import { usePathname } from "next/navigation";
import { Menu, X, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { homeManrope } from "@/components/public/home/homeFonts";
import { cn } from "@/lib/utils";
import { safeJsonParse } from "@/lib/utils";

interface NavLink {
    label: string;
    url: string;
}

interface NavbarProps {
    settings: Record<string, string>;
}

export function Navbar({ settings }: NavbarProps) {
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
    const pathname = usePathname();
    const mobileOpen = mobileMenuPath === pathname;

    const parsedNavLinks = safeJsonParse<NavLink[]>(settings.navbar_links || "[]", []);
    const navLinks = [...parsedNavLinks];

    // Auto-inject Documents if missing
    if (!navLinks.some(link => link.label === "Documents")) {
        const blogIndex = navLinks.findIndex(l => l.label === "Blog");
        if (blogIndex !== -1) {
            navLinks.splice(blogIndex + 1, 0, { label: "Documents", url: "/downloads" });
        } else {
            navLinks.push({ label: "Documents", url: "/downloads" });
        }
    }
    const ctaText = settings.navbar_cta_text || "Join Us";
    const ctaLink = settings.navbar_cta_link || "/register";
    const siteName = settings.site_name || "Nirashray Foundation";

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);


    return (
        <header
            style={{ top: "44px" }}
            className={cn(
                "fixed w-full z-50 transition-all duration-500",
                isScrolled
                    ? "backdrop-blur-md shadow-[0_4px_30px_rgba(0,0,0,0.03)] border-b border-brand-neutral-200/50 bg-[#fcf9f4]/80 py-2 md:py-0"
                    : "bg-transparent py-4 md:py-2"
            )}
        >
            <div className="container mx-auto px-6 max-w-7xl">
                <div className="flex items-center justify-between h-16 md:h-20">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-4 group">
                        <div
                            className="motion-safe:transition-transform motion-safe:group-hover:rotate-6 motion-safe:group-hover:scale-105 w-12 h-12 rounded-full overflow-hidden shadow-sm shrink-0 border border-white"
                        >
                            <Image src={logo} preload alt="Nirashray Foundation Logo" width={48} height={48} className="w-full h-full object-cover" />
                        </div>
                        <div>
                            <p className="font-serif font-bold text-brand-neutral-900 text-xl leading-tight tracking-tight group-hover:text-brand-accent-700 transition-colors">
                                {siteName}
                            </p>
                            <p className="text-xs text-brand-neutral-500 hidden sm:block tracking-widest uppercase font-medium mt-0.5">Empowering Lives</p>
                        </div>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden lg:flex items-center gap-2">
                        {navLinks.map((link) => (
                            <Link
                                key={link.url}
                                href={link.url}
                                className={cn(
                                    "px-4 py-2 text-[15px] font-medium transition-all duration-300 relative group",
                                    pathname === link.url
                                        ? "text-brand-neutral-900"
                                        : "text-brand-neutral-500 hover:text-brand-neutral-900"
                                )}
                            >
                                {link.label}
                                {pathname === link.url && (
                                    <span
                                        className="absolute bottom-1 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-brand-accent-500"
                                    />
                                )}
                                {/* Hover Indicator */}
                                <span className={cn(
                                    "absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-0.5 rounded-full bg-brand-accent-300 transition-all duration-300 opacity-0 group-hover:opacity-100 group-hover:w-4",
                                    pathname === link.url && "hidden"
                                )} />
                            </Link>
                        ))}
                    </nav>

                    {/* CTA Buttons */}
                    <div className="hidden md:flex items-center gap-4">
                        <Button asChild variant="link" className="text-brand-neutral-600 hover:text-brand-neutral-900 font-medium px-4">
                            <Link href="/login">Login</Link>
                        </Button>
                        <Button asChild className={cn(homeManrope.className, "bg-[#ab3600] hover:bg-[#983000] text-white rounded-[8px] px-6 py-5 text-sm font-bold shadow-sm hover:shadow-md transition-all group border-none focus-visible:ring-[#ab3600]/40")}>
                            <Link href="/donate">
                                <Heart className="w-4 h-4 mr-2 fill-white transition-transform group-hover:scale-110" />
                                Donate
                            </Link>
                        </Button>
                        <Button asChild variant="outline" className={cn(homeManrope.className, "rounded-[8px] px-6 py-5 text-sm font-bold bg-[#023727] text-white border-[#023727] hover:bg-[#1f4e3d] hover:text-white hover:border-[#1f4e3d] transition-all shadow-sm hover:shadow-md focus-visible:ring-[#023727]/40 hidden lg:inline-flex")}>
                            <Link href={ctaLink}>
                                {ctaText}
                            </Link>
                        </Button>
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        className="lg:hidden p-2 rounded-full text-brand-neutral-600 hover:bg-brand-neutral-100 transition-colors"
                        onClick={() => setMobileMenuPath(mobileOpen ? null : pathname)}
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-navigation"
                        aria-label="Toggle menu"
                    >
                        {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}

                {mobileOpen && (
                    <div
                        className="lg:hidden bg-[#fcf9f4] border-t border-brand-neutral-200/50 shadow-2xl overflow-hidden absolute w-full"
                    >
                        <nav id="mobile-navigation" className="container mx-auto px-6 py-6 flex flex-col gap-2" onClick={(event) => {
                            if ((event.target as HTMLElement).closest("a")) setMobileMenuPath(null);
                        }}>
                            {navLinks.map((link) => (
                                <Link
                                    key={link.url}
                                    href={link.url}
                                    className={cn(
                                        "px-4 py-4 rounded-xl text-base font-medium transition-all duration-300",
                                        pathname === link.url
                                            ? "bg-brand-accent-50 text-brand-accent-900 font-bold"
                                            : "text-brand-neutral-600 hover:bg-brand-neutral-50"
                                    )}
                                >
                                    {link.label}
                                </Link>
                            ))}
                            <div className="flex flex-col gap-3 mt-6 pt-6 border-t border-brand-neutral-200/50">
                                <Button asChild variant="outline" className="w-full rounded-[8px] py-6 text-base border-2"><Link href="/login">Login</Link></Button>
                                <Button asChild className={cn(homeManrope.className, "w-full rounded-[8px] py-6 text-base bg-[#ab3600] hover:bg-[#983000] text-white font-bold shadow-sm focus-visible:ring-[#ab3600]/40")}>
                                    <Link href="/donate">
                                        <Heart className="w-4 h-4 mr-2 fill-white" />
                                        Donate Now
                                    </Link>
                                </Button>
                                <Button asChild className={cn(homeManrope.className, "w-full rounded-[8px] py-6 text-base bg-[#023727] hover:bg-[#1f4e3d] text-white font-bold shadow-sm focus-visible:ring-[#023727]/40")}>
                                    <Link href={ctaLink}>
                                        {ctaText}
                                    </Link>
                                </Button>
                            </div>
                        </nav>
                    </div>
                )}

        </header>
    );
}
