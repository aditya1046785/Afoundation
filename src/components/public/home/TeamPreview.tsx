"use client";

import { useEffect, useRef, useState } from "react";
import Image from "@/components/ui/site-image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  Pause,
  Play,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
} from "lucide-react";
import { getInitials } from "@/lib/utils";
import { homeManrope, homeGaramond } from "./homeFonts";
import styles from "./HomeDesign.module.css";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  photo: string;
  category: string;
  instagramUrl?: string | null;
  facebookUrl?: string | null;
  twitterUrl?: string | null;
  linkedinUrl?: string | null;
}

interface TeamPreviewProps {
  settings: Record<string, string>;
  members: TeamMember[];
}

const socialLinks = [
  { key: "instagramUrl", label: "Instagram", Icon: Instagram },
  { key: "facebookUrl", label: "Facebook", Icon: Facebook },
  { key: "twitterUrl", label: "Twitter", Icon: Twitter },
  { key: "linkedinUrl", label: "LinkedIn", Icon: Linkedin },
] as const;

export function TeamPreview({ settings, members }: TeamPreviewProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const interactingRef = useRef(false);
  const directionRef = useRef(1);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReducedMotion(preference.matches);
    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => preference.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || members.length < 2) return;
    let frame: number;
    let holdUntil = performance.now() + 2000;
    let transition: { start: number; from: number; to: number } | null = null;
    const animate = (time: number) => {
      const viewport = viewportRef.current;
      if (!viewport || interactingRef.current || document.hidden) {
        transition = null;
        holdUntil = time + 2000;
      } else if (transition) {
        const progress = Math.min((time - transition.start) / 420, 1);
        // A quick, eased arrival followed by a full two seconds at rest.
        const eased = 1 - Math.pow(1 - progress, 3);
        viewport.scrollLeft = transition.from + (transition.to - transition.from) * eased;
        if (progress === 1) {
          transition = null;
          holdUntil = time + 2000;
        }
      } else if (time >= holdUntil) {
        const card = viewport.querySelector("article");
        const limit = viewport.scrollWidth - viewport.clientWidth;
        if (card && limit > 0) {
          const step = card.getBoundingClientRect().width + 24;
          const current = viewport.scrollLeft;
          if (current >= limit - 1) directionRef.current = -1;
          if (current <= 1) directionRef.current = 1;
          const nextIndex = directionRef.current > 0
            ? Math.floor((current + 1) / step) + 1
            : Math.ceil((current - 1) / step) - 1;
          transition = {
            start: time,
            from: current,
            to: Math.max(0, Math.min(limit, nextIndex * step)),
          };
        } else {
          holdUntil = time + 2000;
        }
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [paused, reducedMotion, members.length]);

  const navigate = (direction: number) => {
    setPaused(true);
    const viewport = viewportRef.current;
    const card = viewport?.querySelector("article");
    if (viewport && card) {
      viewport.scrollBy({
        left: direction * (card.getBoundingClientRect().width + 24),
        behavior: reducedMotion ? "instant" : "smooth",
      });
    }
  };

  const heading = settings.team_section_heading || "Meet Our Team";
  const subtext =
    settings.team_section_subtext || "The passionate people behind our mission";

  return (
    <section
      aria-labelledby="home-team-heading"
      className={`${styles.section} ${homeManrope.variable} ${homeGaramond.variable} bg-[#f6f3ee] py-20`}
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-[11px] font-bold uppercase leading-[14px] tracking-[0.06em] text-[#ab3600]">
            Our People
          </p>
          <h2
            id="home-team-heading"
            className="mt-2 font-[family-name:var(--font-home-heading)] text-[32px] font-semibold leading-10 tracking-[-0.015em] text-[#023727] sm:text-5xl sm:leading-[56px]"
          >
            {heading}
          </h2>
          <p className="mt-3 text-base leading-6 text-[#414944]">{subtext}</p>
        </div>

        <div className={styles.teamToolbar}>
          <p id="home-team-hint" className="text-xs font-medium text-[#414944]">
            A shared purpose. Extraordinary people.
            <span className="mt-1 block text-[11px] text-[#5c665f]">Swipe or use the arrows to meet everyone.</span>
          </p>
          <div className="flex shrink-0 items-center gap-2">
            {!reducedMotion && members.length > 1 && (
              <button
                type="button"
                className={styles.teamControl}
                onClick={() => setPaused(!paused)}
                aria-label={paused ? "Play team animation" : "Pause team animation"}
                title={paused ? "Play animation" : "Pause animation"}
              >
                {paused ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}
              </button>
            )}
            <button type="button" className={styles.teamControl} onClick={() => navigate(-1)} aria-label="Previous team members" aria-controls="home-team-cards">
              <ArrowLeft aria-hidden="true" size={18} />
            </button>
            <button type="button" className={styles.teamControl} onClick={() => navigate(1)} aria-label="Next team members" aria-controls="home-team-cards">
              <ArrowRight aria-hidden="true" size={18} />
            </button>
          </div>
        </div>
        <div
          id="home-team-cards"
          ref={viewportRef}
          className={styles.teamViewport}
          role="region"
          aria-label="Our team members"
          aria-describedby="home-team-hint"
          tabIndex={0}
          onMouseEnter={() => { interactingRef.current = true; }}
          onMouseLeave={() => { interactingRef.current = false; }}
          onFocusCapture={() => setPaused(true)}
          onPointerDown={() => setPaused(true)}
          onWheel={() => setPaused(true)}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              navigate(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}
        >
          {members.map((member) => (
            <article
              key={member.id}
              className={`group ${styles.teamCard}`}
            >
              <div className="absolute inset-0 overflow-hidden bg-[#e5e2dd]">
                {member.photo ? (
                  <Image
                    src={member.photo}
                    alt={member.name}
                    fill
                    className="object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-105"
                    sizes="(max-width: 639px) 78vw, (max-width: 1023px) 280px, 290px"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-[#023727]/10">
                    <span className="font-[family-name:var(--font-home-heading)] text-6xl font-semibold text-[#023727]">
                      {getInitials(member.name)}
                    </span>
                  </div>
                )}
                {member.category && (
                  <span className="absolute top-4 left-4 right-4 w-fit max-w-[calc(100%-2rem)] rounded-[4px] border border-[#c0c8c3]/40 bg-[#fcf9f4]/95 px-3 py-1.5 text-[11px] font-semibold leading-4 tracking-wide text-[#023727] backdrop-blur-sm">
                    {member.category}
                  </span>
                )}
              </div>

              <div className="relative mt-auto flex flex-col border-t border-white/70 bg-white/95 px-4 py-3 backdrop-blur-md">
                <h3 className="font-[family-name:var(--font-home-heading)] text-[22px] font-semibold leading-6 text-[#023727]">
                  {member.name}
                </h3>
                <p className="mt-1 text-xs font-semibold leading-5 tracking-wide text-[#ab3600]">
                  {member.role}
                </p>
                {socialLinks.some(({ key }) => member[key]) && (
                  <div className="pt-2">
                    <div className="flex flex-wrap gap-2">
                      {socialLinks.map(({ key, label, Icon }) =>
                        member[key] ? (
                          <a
                            key={key}
                            href={member[key]!}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${member.name} on ${label}`}
                            className="flex size-10 items-center justify-center rounded-[8px] bg-[#f6f3ee] text-[#023727] transition-colors hover:bg-[#023727] hover:text-white"
                          >
                            <Icon aria-hidden="true" className="size-4" />
                          </a>
                        ) : null,
                      )}
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/team"
            className="inline-flex items-center justify-center gap-2.5 rounded-[8px] bg-[#023727] px-7 py-4 text-sm font-bold leading-5 tracking-[0.02em] text-white shadow-sm transition-all hover:bg-[#1f4e3d] hover:shadow-md"
          >
            Meet The Full Team
            <ArrowRight aria-hidden="true" className="size-[18px]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
