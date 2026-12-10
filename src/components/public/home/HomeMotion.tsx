"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { animate, inView } from "framer-motion";
import "lenis/dist/lenis.css";

/** Progressive enhancement: server-rendered content is always visible. */
export function HomeMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".home-content");
    if (!root) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let dispose = () => {};
    const setup = () => {
      dispose();
      if (preference.matches) return;
      const lenis = new Lenis({
        autoRaf: true,
        lerp: 0.12,
        smoothWheel: true,
        syncTouch: false,
        allowNestedScroll: true,
        anchors: false,
        prevent: (node) => Boolean(node.closest('dialog, [role="dialog"], input, textarea, select')),
      });
      const onAnchor = (event: MouseEvent) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
        if (!link || !root.contains(link)) return;
        const target = document.getElementById(link.hash.slice(1));
        if (!target) return;
        event.preventDefault();
        event.stopPropagation();
        lenis.scrollTo(window.scrollY + target.getBoundingClientRect().top - 150, { duration: 1.1, lerp: 0 });
        history.pushState(null, "", link.hash);
      };
      root.addEventListener("click", onAnchor, true);
      // The existing event dialog and mobile overlays lock the body.
      const syncLock = () => {
        const locked = [document.body, document.documentElement].some(
          (element) => getComputedStyle(element).overflowY === "hidden",
        );
        if (locked) lenis.stop();
        else lenis.start();
      };
      const locks = new MutationObserver(syncLock);
      locks.observe(document.body, { attributes: true, attributeFilter: ["style", "class"] });
      syncLock();
      const animations = new Set<ReturnType<typeof animate>>();
      const targets = root.querySelectorAll<HTMLElement>(
        '[data-home-section] h2, [data-home-section="causes"] article, [data-home-section="stories"] article, [data-home-reveal]',
      );
      const stopObserving = inView(targets, (element) => {
        // Never hide content ahead of scrolling or move a focused control.
        if (element.contains(document.activeElement)) return;
        const siblings = Array.from(element.parentElement?.children ?? []);
        const delay = element.tagName === "ARTICLE" ? Math.min(siblings.indexOf(element) * 0.07, 0.14) : 0;
        const animation = animate(element, {
          opacity: [0.55, 1], y: [24, 0],
        }, { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] });
        animations.add(animation);
        void animation.then(() => { animation.cancel(); animations.delete(animation); });
      }, { margin: "0px 0px -40px 0px" });
      dispose = () => {
        root.removeEventListener("click", onAnchor, true);
        stopObserving();
        locks.disconnect();
        lenis.destroy();
        animations.forEach((animation) => animation.cancel());
        animations.clear();
      };
    };
    setup();
    preference.addEventListener("change", setup);
    return () => { dispose(); preference.removeEventListener("change", setup); };
  }, []);
  return null;
}
