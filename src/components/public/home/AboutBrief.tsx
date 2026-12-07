"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "@/components/ui/site-image";
import storyFallback from "../../../../public/hero-bg.jpg";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2 } from "lucide-react";

interface AboutBriefProps {
    settings: Record<string, string>;
    galleryImages: string[];
}

export function AboutBrief({ settings, galleryImages }: AboutBriefProps) {
    const eyebrow = settings.about_brief_eyebrow || "Our Story";
    const heading = settings.about_brief_heading || "Who We Are";
    const text = settings.about_brief_text || "";
    const image = settings.about_brief_image || "/hero-bg.jpg";
    const ctaText = settings.about_brief_cta_text || "Learn More About Us";
    const ctaLink = settings.about_brief_cta_link || "/about";
    const storyPhotos = useMemo(() => {
        const fallbackPhotos = [image, settings.hero_image || "/hero-bg.jpg"];
        const uniquePhotos = Array.from(
            new Set([...(galleryImages || []), ...fallbackPhotos].filter(Boolean))
        );

        return uniquePhotos.length > 0 ? uniquePhotos : ["/hero-bg.jpg"];
    }, [galleryImages, image, settings.hero_image]);
    const showcasedPhotos = useMemo(() => storyPhotos.slice(0, 6), [storyPhotos]);

    const [activePhotoIndex, setActivePhotoIndex] = useState(0);

    useEffect(() => {
        if (showcasedPhotos.length <= 1) return;

        const timer = window.setInterval(() => {
            setActivePhotoIndex((current) => (current + 1) % showcasedPhotos.length);
        }, 4500);

        return () => window.clearInterval(timer);
    }, [showcasedPhotos]);

    if (!text) return null;

    const visiblePhotoIndex = activePhotoIndex % showcasedPhotos.length;
    const mainPhoto = showcasedPhotos[visiblePhotoIndex];

    const highlights = (settings.about_brief_highlights || "Registered NGO under Societies Registration Act\n80G Tax Exemption Certificate\nFully transparent fund utilization\nActive across multiple communities")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

    return (
        <motion.section
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="py-16 md:py-20 bg-[#fcf9f4] relative overflow-hidden"
        >
            {/* Delicate Watercolor Splash in BG */}
            <div className="absolute -top-[10%] left-[20%] w-125 h-125 bg-brand-accent-100/30 rounded-full mix-blend-multiply filter blur-[90px] pointer-events-none" />

            <div className="container mx-auto px-6 max-w-7xl relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-16 items-center">
                    {/* Featured Moment Gallery */}
                    <div className="relative w-full">
                        <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:max-w-[560px]">
                            <div className="absolute -inset-3 rounded-2xl border border-brand-accent-100 bg-white/75 shadow-[0_22px_60px_-30px_rgba(15,23,42,0.45)] sm:-inset-4 sm:rounded-[1.5rem]" />
                            <div
                                className="absolute -inset-3 rounded-2xl opacity-25 pointer-events-none mix-blend-multiply sm:-inset-4 sm:rounded-[1.5rem]"
                                style={{
                                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                                }}
                            />

                            <div className="relative grid gap-3 lg:grid-cols-[1fr_5.75rem]">
                                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-brand-neutral-200 shadow-[0_18px_45px_-26px_rgba(15,23,42,0.55)] sm:rounded-[1.5rem] lg:aspect-[5/6]">
                                    <Image
                                        key={mainPhoto}
                                        src={mainPhoto === "/hero-bg.jpg" ? storyFallback : mainPhoto}
                                        placeholder={mainPhoto === "/hero-bg.jpg" ? "blur" : "empty"}
                                        alt="Nirashray Foundation community moment"
                                        fill
                                        className="object-cover transition-opacity duration-500"
                                        sizes="(max-width: 640px) 90vw, (max-width: 1024px) 448px, 460px"
                                    />
                                    <div className="absolute inset-0 bg-linear-to-t from-brand-neutral-950/30 via-transparent to-white/5" />
                                    <div className="absolute left-4 top-4 flex gap-1.5">
                                        {showcasedPhotos.map((photo, index) => (
                                            <span
                                                key={`${photo}-dot`}
                                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                                    index === visiblePhotoIndex ? "w-8 bg-white" : "w-3 bg-white/45"
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-6 gap-2 lg:grid-cols-1 lg:grid-rows-6">
                                    {showcasedPhotos.map((photo, index) => (
                                        <button
                                            key={photo}
                                            type="button"
                                            aria-label={`Show story image ${index + 1}`}
                                            onClick={() => setActivePhotoIndex(index)}
                                            className={`relative aspect-square overflow-hidden rounded-xl border bg-white p-1 shadow-sm transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent-500 focus-visible:ring-offset-2 ${
                                                index === visiblePhotoIndex
                                                    ? "border-brand-accent-400 shadow-[0_12px_30px_-18px_rgba(180,83,9,0.9)]"
                                                    : "border-brand-neutral-200 opacity-75 hover:opacity-100"
                                            }`}
                                        >
                                            <span className="relative block h-full w-full overflow-hidden rounded-lg bg-brand-neutral-100">
                                                <Image
                                                    src={photo === "/hero-bg.jpg" ? storyFallback : photo}
                                                    alt=""
                                                    fill
                                                    className="object-cover"
                                                    sizes="(max-width: 1024px) 15vw, 92px"
                                                />
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Content Editorial Layout */}
                    <div className="pl-0 lg:pl-6">
                        <div>
                            <p className="font-serif italic text-brand-accent-600 text-lg md:text-xl tracking-wide mb-3">
                                {eyebrow}
                            </p>
                            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-brand-neutral-800 mb-6 leading-[1.08] tracking-tight relative inline-block">
                                {heading}
                                <svg className="absolute -bottom-1 -left-1 w-[110%] h-3 text-brand-accent-300 stroke-current opacity-80" viewBox="0 0 100 10" preserveAspectRatio="none">
                                    <path d="M0,5 Q50,-2 100,5" fill="none" strokeWidth="4" strokeLinecap="round" />
                                </svg>
                            </h2>

                            <p className="text-brand-neutral-600 leading-relaxed mb-8 text-base md:text-lg font-normal max-w-lg">
                                {text}
                            </p>
                        </div>

                        {/* Elegantly styled Highlights */}
                        <ul className="space-y-4 mb-10">
                            {highlights.map((item) => (
                                <li key={item} className="flex items-center gap-4">
                                    <div className="w-8 h-8 rounded-full bg-brand-accent-50 flex items-center justify-center shrink-0 border border-brand-accent-100">
                                        <CheckCircle2 className="w-4 h-4 text-brand-accent-500" />
                                    </div>
                                    <span className="text-brand-neutral-600 font-medium tracking-wide text-sm">{item}</span>
                                </li>
                            ))}
                        </ul>

                        <div>
                            <Link href={ctaLink}>
                                <Button variant="ghost" className="rounded-[8px] px-6 py-4 text-base font-medium text-brand-neutral-700 border-2 border-brand-neutral-200 hover:border-brand-neutral-800 hover:bg-transparent transition-all duration-300 group shadow-sm">
                                    {ctaText}
                                    <ArrowRight className="ml-2 h-4 w-4 text-brand-accent-600 transition-transform group-hover:translate-x-1" />
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </motion.section>
    );
}
