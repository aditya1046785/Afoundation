"use client";

import Link from "next/link";
import { ArrowRight, ArrowLeft, Pause, Play } from "lucide-react";
import { homeManrope, homeGaramond } from "./homeFonts";
import styles from "./HomeDesign.module.css";
import teamStyles from "./TeamPreview.module.css";
import { useTeamCarousel } from "@/hooks/useTeamCarousel";
import { TeamMemberCard, type TeamPreviewMember } from "./TeamMemberCard";

interface TeamPreviewProps {
  settings: Record<string, string>;
  members: TeamPreviewMember[];
}

export function TeamPreview({ settings, members }: TeamPreviewProps) {
  const { viewportRef, interactingRef, paused, setPaused, reducedMotion, navigate } =
    useTeamCarousel(members.length);

  const heading = settings.team_section_heading || "Meet Our Team";
  const subtext = settings.team_section_subtext || "The passionate people behind our mission";

  return (
    <section
      data-home-section="team"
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

        <div className={teamStyles.teamToolbar}>
          <p id="home-team-hint" className="text-xs font-medium text-[#414944]">
            A shared purpose. Extraordinary people.
            <span className="mt-1 block text-[11px] text-[#5c665f]">
              Swipe or use the arrows to meet everyone.
            </span>
          </p>
          <div className="flex shrink-0 items-center gap-2">
            {!reducedMotion && members.length > 1 && (
              <button
                type="button"
                className={teamStyles.teamControl}
                onClick={() => setPaused(!paused)}
                aria-label={paused ? "Play team animation" : "Pause team animation"}
                title={paused ? "Play animation" : "Pause animation"}
              >
                {paused ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}
              </button>
            )}
            <button
              type="button"
              className={teamStyles.teamControl}
              onClick={() => navigate(-1)}
              aria-label="Previous team members"
              aria-controls="home-team-cards"
            >
              <ArrowLeft aria-hidden="true" size={18} />
            </button>
            <button
              type="button"
              className={teamStyles.teamControl}
              onClick={() => navigate(1)}
              aria-label="Next team members"
              aria-controls="home-team-cards"
            >
              <ArrowRight aria-hidden="true" size={18} />
            </button>
          </div>
        </div>

        <div
          id="home-team-cards"
          ref={viewportRef}
          className={teamStyles.teamViewport}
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
            <TeamMemberCard key={member.id} member={member} />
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
