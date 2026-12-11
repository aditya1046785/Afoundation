import { formatDate } from "@/lib/utils";

export const ID_CARD_GEOMETRY = {
  CARD_W: 591,
  CARD_H: 1004,
  GAP: 28,
  COMBINED_W: 591 * 2 + 28,
  MAX_W: 680,
} as const;

export function getIDCardPreviewDimensions() {
  const { CARD_W, CARD_H, GAP, COMBINED_W, MAX_W } = ID_CARD_GEOMETRY;
  const scale = Math.min(1, MAX_W / COMBINED_W);
  return {
    scale,
    previewW: Math.round(COMBINED_W * scale),
    previewH: Math.round(CARD_H * scale),
    cardScaledW: Math.round(CARD_W * scale),
    gapScaledW: Math.round(GAP * scale),
  };
}

export function dateInputValue(daysFromNow = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

export function sanitizeIntMonths(joinDate: string, expiryDate: string): number {
  const from = joinDate ? new Date(joinDate) : new Date();
  const to = expiryDate ? new Date(expiryDate) : new Date(from);
  const diffMs = Math.max(0, to.getTime() - from.getTime());
  const months = Math.round(diffMs / (1000 * 60 * 60 * 24 * 30));
  return Math.max(1, months || 12);
}

export function buildOfflineCardQrPayload(
  memberId: string,
  fullName: string,
  cardNumber: string,
  origin: string,
): string {
  return JSON.stringify({
    type: "OFFLINE_MEMBER_CARD",
    id: memberId,
    name: fullName,
    cardNo: cardNumber,
    url: origin ? `${origin}/verify/${encodeURIComponent(memberId)}` : undefined,
  });
}

export function formatCardDateLabel(value: string, emptyFallback = "-"): string {
  if (!value) return emptyFallback;
  return formatDate(new Date(value));
}

/** Capture a scaled ID-card preview DOM node at full resolution and save as landscape PDF. */
export async function exportCardElementToPdf(
  el: HTMLDivElement,
  fileName: string,
  waitMs = 120,
): Promise<void> {
  const parent = el.parentElement;
  if (!parent) return;

  const { COMBINED_W, CARD_H } = ID_CARD_GEOMETRY;
  const prevEl = {
    transform: el.style.transform,
    transformOrigin: el.style.transformOrigin,
    width: el.style.width,
    height: el.style.height,
  };
  const prevParent = {
    overflow: parent.style.overflow,
    width: parent.style.width,
    height: parent.style.height,
    borderRadius: parent.style.borderRadius,
  };

  try {
    const { toPng } = await import("html-to-image");
    const jsPDF = (await import("jspdf")).default;

    el.style.transform = "none";
    el.style.transformOrigin = "top left";
    el.style.width = `${COMBINED_W}px`;
    el.style.height = `${CARD_H}px`;

    parent.style.overflow = "visible";
    parent.style.width = `${COMBINED_W}px`;
    parent.style.height = `${CARD_H}px`;
    parent.style.borderRadius = "0";

    await new Promise((r) => setTimeout(r, waitMs));
    const imgData = await toPng(el, {
      pixelRatio: 3,
      cacheBust: true,
      width: COMBINED_W,
      height: CARD_H,
      backgroundColor: "#f5f0eb",
    });

    const pdf = new jsPDF({ orientation: "landscape", unit: "px", format: [COMBINED_W, CARD_H] });
    pdf.addImage(imgData, "PNG", 0, 0, COMBINED_W, CARD_H);
    pdf.save(fileName);
  } finally {
    el.style.transform = prevEl.transform;
    el.style.transformOrigin = prevEl.transformOrigin;
    el.style.width = prevEl.width;
    el.style.height = prevEl.height;
    parent.style.overflow = prevParent.overflow;
    parent.style.width = prevParent.width;
    parent.style.height = prevParent.height;
    parent.style.borderRadius = prevParent.borderRadius;
  }
}
