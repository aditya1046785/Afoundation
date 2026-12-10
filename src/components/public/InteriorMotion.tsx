"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { animate, inView } from "framer-motion";
import "lenis/dist/lenis.css";

/** The homepage owns its motion; this enhances interior and account routes. */
export function InteriorMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/") return;
    const root = document.querySelector<HTMLElement>(
      ".public-main > .interior-page, .public-main > .interior-standalone, .auth-theme",
    );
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
      const seen = new WeakSet<Element>();
      const stops: Array<() => void> = [];
      const reveal = () => {
        const targets = root.querySelectorAll<HTMLElement>(
          "h1, h2, .interior-photo, .interior-card, article, [data-interior-reveal]",
        );
        targets.forEach((target) => {
          if (seen.has(target)) return;
          seen.add(target);
          stops.push(inView(target, (element) => {
            if (element.contains(document.activeElement)) return;
            const animation = animate(element, { opacity: [0.55, 1], y: [24, 0] },
              { duration: 0.65, ease: [0.22, 1, 0.36, 1] });
            animations.add(animation);
            void animation.then(() => { animation.cancel(); animations.delete(animation); });
          }, { margin: "0px 0px -40px 0px" }));
        });
      };
      reveal();
      const content = new MutationObserver(reveal);
      content.observe(root, { childList: true, subtree: true });

      dispose = () => {
        content.disconnect();
        stops.forEach((stop) => stop());
        locks.disconnect();
        lenis.destroy();
        animations.forEach((animation) => animation.cancel());
        animations.clear();
      };
    };

    setup();
    preference.addEventListener("change", setup);
    return () => { dispose(); preference.removeEventListener("change", setup); };
  }, [pathname]);

  return null;
}
