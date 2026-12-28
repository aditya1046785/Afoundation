import Link from "next/link";
import { ArrowRight, HandHeart, Heart, IdCard } from "lucide-react";
import styles from "./HeroSection.module.css";
import { HeroAccreditations, HeroTrustPillars } from "./HeroHighlights";
import { HeroGalleryShowcase } from "./HeroGalleryShowcase";
import type { HeroGalleryPhoto } from "@/logic/hero-gallery";

interface HeroSectionProps {
  galleryPhotos?: HeroGalleryPhoto[];
}

export function HeroSection({ galleryPhotos = [] }: HeroSectionProps) {
  return (
    <div className={`${styles.hero}`}>
      <section className={`${styles.heroSurface} relative w-full pb-14 pt-28 lg:pb-20 overflow-hidden`}>
        <div className={styles.heroBackdrop} aria-hidden="true" />

        <div className="max-w-7xl mx-auto px-6 relative z-20">
          <HeroAccreditations />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-[12px] bg-[#023727]/10 border border-[#023727]/20 text-[#023727] text-xs leading-4 tracking-[0.04em] font-bold mb-4 shadow-sm">
                <HandHeart aria-hidden="true" className="shrink-0 size-[18px] text-[#ab3600]" />
                <span className="tracking-wide">
                  Nirashray Foundation • Trust Registered Non-Profit • 80G
                  Tax-Exempt
                </span>
              </div>

              <h1 className="text-[32px] sm:text-5xl text-[#023727] font-bold tracking-tight leading-tight mb-4">
                Nirashray Foundation | NGO in Prayagraj – Kanya Shiksha, Magh Mela Annakshetra &amp;
                Holy Gauseva
              </h1>

              <div className="flex items-center gap-3 mb-4">
                <span className="h-0.5 w-10 bg-[#ab3600]"></span>
                <span className="text-[22px] leading-[30px] text-[#ab3600] font-semibold tracking-wide">
                  “कन्या शिक्षा • सुरभि गऊ सेवा • माघ मेला अन्नक्षेत्र • वैदिक
                  संस्कार”
                </span>
              </div>

              <p className="text-lg leading-7 text-[#1c1c19] mb-8 leading-relaxed max-w-2xl font-normal">
                Fostering digital literacy for underprivileged girls, providing
                lifelong shelter and medical care for rescued cattle, and
                running continuous Annakshetra Bhandara at Prayagraj Triveni
                Sangam.
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-10 w-full">
                <Link
                  className="inline-flex max-w-full items-center gap-2.5 px-5 sm:px-8 py-4 bg-[#ab3600] hover:bg-[#983000] text-[#ffffff] rounded-[8px] text-sm leading-5 tracking-[0.02em] font-bold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:scale-[0.98]"
                  href="#quick-donation"
                >
                  <Heart aria-hidden="true" className="shrink-0 size-[22px]" />
                  <span>Donate Now (80G Tax Exemption)</span>
                  <ArrowRight aria-hidden="true" className="shrink-0 size-[18px]" />
                </Link>

                <Link
                  className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#e7eddf] hover:bg-[#d5e1ca] text-[#023727] rounded-[8px] text-sm leading-5 tracking-[0.02em] font-bold shadow-sm hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:scale-[0.98]"
                  href="#onboarding-hub"
                >
                  <IdCard aria-hidden="true" className="shrink-0 size-[22px]" />
                  <span>Register / Volunteer Login</span>
                </Link>
              </div>

              <HeroTrustPillars />
            </div>
            <HeroGalleryShowcase photos={galleryPhotos} />
          </div>
        </div>
      </section>
    </div>
  );
}
