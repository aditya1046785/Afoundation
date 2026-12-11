"use client";

import { useEffect, useRef, useState } from "react";
import { computeCarouselStep } from "@/logic/home-media-team";

/** Manage auto-scrolling, reduced-motion detection, and manual navigation for TeamPreview. */
export function useTeamCarousel(itemCount: number) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const interactingRef = useRef(false);
  const directionRef = useRef<1 | -1>(1);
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
    if (paused || reducedMotion || itemCount < 2) return;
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
          const next = computeCarouselStep(viewport.scrollLeft, limit, step, directionRef.current);
          directionRef.current = next.nextDirection;
          transition = { start: time, from: viewport.scrollLeft, to: next.target };
        } else {
          holdUntil = time + 2000;
        }
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [paused, reducedMotion, itemCount]);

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

  return { viewportRef, interactingRef, paused, setPaused, reducedMotion, navigate };
}
