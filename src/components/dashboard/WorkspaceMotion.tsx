"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { animate, inView } from "framer-motion";

/** Reveal workspace sections as the dashboard's own scroll container moves. */
export function WorkspaceMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".workspace-theme main");
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seen = new WeakSet<Element>();
    const stops: Array<() => void> = [];
    const animations = new Set<ReturnType<typeof animate>>();
    const observe = () => {
      root.querySelectorAll<HTMLElement>("h1, h2, section, [data-slot='card']").forEach((target) => {
        if (seen.has(target)) return;
        seen.add(target);
        stops.push(inView(target, (element) => {
          if (element.contains(document.activeElement)) return;
          const animation = animate(element, { opacity: [0.6, 1], y: [18, 0] },
            { duration: 0.6, ease: [0.22, 1, 0.36, 1] });
          animations.add(animation);
          void animation.then(() => { animation.cancel(); animations.delete(animation); });
        }, { root, margin: "0px 0px -30px 0px" }));
      });
    };
    observe();
    const content = new MutationObserver(observe);
    content.observe(root, { childList: true, subtree: true });
    return () => {
      content.disconnect();
      stops.forEach((stop) => stop());
      animations.forEach((animation) => animation.cancel());
    };
  }, [pathname]);

  return null;
}
