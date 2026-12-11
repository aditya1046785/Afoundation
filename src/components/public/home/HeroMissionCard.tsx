import Image from "@/components/ui/site-image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, HandHeart } from "lucide-react";
import styles from "./HeroSection.module.css";

const HERO_MISSION_IMAGE =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCHGYZtTzlGXpQIhI5HlXA61OSk7DLL_aUwzHvfQzm2k9-iQj51xkmQKoT7g1SKnsS2IP1nF0BVjpA2mrhIOh1TftBqCLjIEgs1XkUmzF9L9xUF-GEl1HOI40-aJ_xxe8TQnYmsz0oWmhaBjD7FY78Bh4aRq7cB84LxWWZos8XqMuwNL2qG5BWQmH2-hRNIctLOUQFcW3n0kglOHwTBgVN06jMYFOu3xMqmnT0hoHV3";

export function HeroMissionCard() {
  return (
    <div className={`lg:col-span-5 ${styles.missionComposition}`}>
      <div className={styles.missionFigure}>
        <div className={styles.missionInner}>
          <div className={styles.missionPhoto}>
            <Image
              alt="Nirashray Foundation field operations across Prayagraj and Kashi"
              className={styles.missionImage}
              src={HERO_MISSION_IMAGE}
              fill
              sizes="(min-width: 1024px) 460px, (min-width: 560px) 480px, calc(100vw - 64px)"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"></div>

            <div className={styles.missionLabel}>
              <HandHeart aria-hidden="true" className="shrink-0 size-[16px] text-[#ab3600]" />
              <span className="text-[11px] leading-[14px] tracking-[0.06em] font-bold text-[#1c1c19]">
                त्रिवेणी व काशी सेवा धाम
              </span>
            </div>

            <div className={styles.missionStatus}>
              <span className="w-2 h-2 rounded-[12px] bg-[#f7bd48] motion-safe:animate-pulse"></span>
              <span>सक्रिय क्षेत्र सेवाएँ • UP &amp; Bihar</span>
            </div>
          </div>

          <div className={`${styles.missionCaption} space-y-3.5 text-left`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[22px] leading-[30px] text-[#023727] font-bold">
                श्री काशी-प्रयाग समग्र सेवा प्रकल्प
              </h3>
              <span className="px-2.5 py-1 rounded bg-[#ffdea6] text-[#402c00] text-[11px] font-bold uppercase">
                निःस्वार्थ सेवा
              </span>
            </div>

            <p className="text-sm leading-5 text-[#414944] leading-relaxed">
              निराश्रय फ़ाउंडेशन द्वारा संचालित निःशुल्क बालिका तकनीकी
              विद्यापीठ, वृद्ध व अस्वस्थ गोवंश का आजीवन संरक्षण तथा संगम तट पर
              निरंतर त्रिवेणी महाप्रसाद अन्नक्षेत्र।
            </p>

            <div className="pt-3 border-t border-[#c0c8c3]/40 flex flex-wrap gap-3 items-center justify-between text-xs leading-4 tracking-[0.04em]">
              <div className="flex items-center gap-1.5 text-[#ab3600] font-bold">
                <BadgeCheck aria-hidden="true" className="shrink-0 size-[18px]" />
                <span>80G प्रमाणित न्यास</span>
              </div>
              <Link
                className="inline-flex items-center gap-1.5 text-[#023727] font-bold hover:text-[#ab3600] transition-colors"
                href="#events"
              >
                <span>Explore All Seva Projects</span>
                <ArrowRight aria-hidden="true" className="shrink-0 size-[16px]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
