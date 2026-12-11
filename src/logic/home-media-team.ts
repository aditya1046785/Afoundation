export const SEVA_TAB_IDS = ["kitchen", "classrooms", "rescue", "temple"] as const;
export type SevaTabId = (typeof SEVA_TAB_IDS)[number];

/** Compute next tab ID for roving-tabindex keyboard navigation, or null if unhandled. */
export function resolveSevaTabKey(key: string, activeTab: string): SevaTabId | null {
  const index = SEVA_TAB_IDS.indexOf(activeTab as SevaTabId);
  if (index < 0) return null;
  if (key === "ArrowRight") return SEVA_TAB_IDS[(index + 1) % SEVA_TAB_IDS.length];
  if (key === "ArrowLeft") return SEVA_TAB_IDS[(index + SEVA_TAB_IDS.length - 1) % SEVA_TAB_IDS.length];
  if (key === "Home") return SEVA_TAB_IDS[0];
  if (key === "End") return SEVA_TAB_IDS[SEVA_TAB_IDS.length - 1];
  return null;
}

/** Compute next carousel direction and clamped scroll target for TeamPreview auto-scroll. */
export function computeCarouselStep(
  current: number,
  limit: number,
  step: number,
  direction: 1 | -1,
): { nextDirection: 1 | -1; target: number } {
  let nextDirection = direction;
  if (current >= limit - 1) nextDirection = -1;
  if (current <= 1) nextDirection = 1;
  const nextIndex = nextDirection > 0
    ? Math.floor((current + 1) / step) + 1
    : Math.ceil((current - 1) / step) - 1;
  return {
    nextDirection,
    target: Math.max(0, Math.min(limit, nextIndex * step)),
  };
}
