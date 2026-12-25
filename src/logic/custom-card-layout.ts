import type { CustomCardType } from "@/schemas/id-cards";

export const CUSTOM_CARD_SIZE = { width: 1024, height: 1536 } as const;

export type CardFieldBox = {
    key: "designation" | "name" | "cardNumber" | "bloodGroup" | "phone" | "validUntil";
    x: number;
    y: number;
    maxW: number;
    fontSize: number;
    minFontSize: number;
    color: string;
    bold: boolean;
};

export type CardRect = { x: number; y: number; w: number; h: number; radius: number };

export type CardTemplateLayout = {
    type: CustomCardType;
    label: string;
    prefix: string;
    frontSrc: string;
    backSrc: string | null;
    photo: CardRect;
    initialsBg: string;
    initialsColor: string;
    qr: CardRect | null;
    fields: CardFieldBox[];
};

export const SEVAK_LAYOUT: CardTemplateLayout = {
    type: "SEVAK",
    label: "Sevak",
    prefix: "NF-",
    frontSrc: "/images/id-cards/sevak-front.jpg",
    backSrc: "/images/id-cards/sevak-back.jpg",
    photo: { x: 229, y: 645, w: 271, h: 301, radius: 26 },
    initialsBg: "#f2dece",
    initialsColor: "#7c2d12",
    qr: null,
    fields: [
        { key: "name", x: 368, y: 1122, maxW: 480, fontSize: 28, minFontSize: 18, color: "#1e293b", bold: true },
        { key: "cardNumber", x: 368, y: 1185, maxW: 480, fontSize: 30, minFontSize: 20, color: "#0f2547", bold: true },
        { key: "bloodGroup", x: 425, y: 1242, maxW: 420, fontSize: 28, minFontSize: 20, color: "#991b1b", bold: true },
        { key: "phone", x: 368, y: 1300, maxW: 480, fontSize: 28, minFontSize: 18, color: "#1e293b", bold: true },
    ],
};

export const OFFICIAL_LAYOUT: CardTemplateLayout = {
    type: "OFFICIAL",
    label: "Official",
    prefix: "NF-O-",
    frontSrc: "/images/id-cards/official-front.jpg",
    backSrc: "/images/id-cards/official-back.jpg",
    photo: { x: 733, y: 174, w: 201, h: 295, radius: 16 },
    initialsBg: "#0f4232",
    initialsColor: "#f3e3b4",
    qr: { x: 112, y: 1115, w: 225, h: 222, radius: 22 },
    fields: [
        { key: "designation", x: 372, y: 710, maxW: 525, fontSize: 28, minFontSize: 17, color: "#063b2b", bold: true },
        { key: "name", x: 372, y: 794, maxW: 525, fontSize: 30, minFontSize: 18, color: "#0c221b", bold: true },
        { key: "cardNumber", x: 372, y: 879, maxW: 525, fontSize: 28, minFontSize: 18, color: "#063b2b", bold: true },
        { key: "phone", x: 372, y: 963, maxW: 525, fontSize: 28, minFontSize: 18, color: "#0c221b", bold: true },
        { key: "validUntil", x: 372, y: 1047, maxW: 525, fontSize: 28, minFontSize: 18, color: "#0c221b", bold: true },
    ],
};

export const MEMBER_CARD_LAYOUT: CardTemplateLayout = {
    type: "MEMBER_CARD",
    label: "Member",
    prefix: "NF-M-",
    frontSrc: "/images/id-cards/member-front.jpg",
    backSrc: "/images/id-cards/member-back.jpg",
    photo: { x: 79, y: 587, w: 258, h: 398, radius: 22 },
    initialsBg: "#dbeafe",
    initialsColor: "#1e3a8a",
    qr: { x: 734, y: 1102, w: 211, h: 196, radius: 16 },
    fields: [
        { key: "name", x: 574, y: 811, maxW: 365, fontSize: 24, minFontSize: 15, color: "#0f2547", bold: true },
        { key: "cardNumber", x: 612, y: 893, maxW: 328, fontSize: 25, minFontSize: 16, color: "#0f2547", bold: true },
        { key: "phone", x: 574, y: 974, maxW: 365, fontSize: 24, minFontSize: 16, color: "#0f2547", bold: true },
        { key: "validUntil", x: 574, y: 1055, maxW: 365, fontSize: 24, minFontSize: 16, color: "#0f2547", bold: true },
    ],
};

export const VOLUNTEER_LAYOUT: CardTemplateLayout = {
    type: "VOLUNTEER",
    label: "Volunteer",
    prefix: "NF-V-",
    frontSrc: "/images/id-cards/volunteer-front.jpg",
    backSrc: "/images/id-cards/volunteer-back.jpg",
    photo: { x: 771, y: 122, w: 186, h: 266, radius: 14 },
    initialsBg: "#ffedd5",
    initialsColor: "#9a3412",
    qr: { x: 722, y: 1131, w: 192, h: 184, radius: 14 },
    fields: [
        { key: "name", x: 340, y: 700, maxW: 560, fontSize: 28, minFontSize: 17, color: "#064e3b", bold: true },
        { key: "cardNumber", x: 476, y: 812, maxW: 424, fontSize: 28, minFontSize: 18, color: "#064e3b", bold: true },
        { key: "phone", x: 355, y: 924, maxW: 545, fontSize: 28, minFontSize: 18, color: "#064e3b", bold: true },
        { key: "validUntil", x: 325, y: 1037, maxW: 575, fontSize: 28, minFontSize: 18, color: "#064e3b", bold: true },
    ],
};

export const STAFF_LAYOUT: CardTemplateLayout = {
    type: "STAFF",
    label: "Staff",
    prefix: "NF-S-",
    frontSrc: "/images/id-cards/staff-front.jpg",
    backSrc: "/images/id-cards/staff-back.jpg",
    photo: { x: 88, y: 605, w: 292, h: 438, radius: 22 },
    initialsBg: "#ccfbf1",
    initialsColor: "#115e59",
    qr: { x: 758, y: 1148, w: 174, h: 174, radius: 16 },
    fields: [
        { key: "designation", x: 650, y: 821, maxW: 285, fontSize: 24, minFontSize: 15, color: "#06444a", bold: true },
        { key: "name", x: 584, y: 888, maxW: 350, fontSize: 24, minFontSize: 15, color: "#06444a", bold: true },
        { key: "cardNumber", x: 666, y: 955, maxW: 268, fontSize: 24, minFontSize: 15, color: "#06444a", bold: true },
        { key: "phone", x: 596, y: 1022, maxW: 338, fontSize: 24, minFontSize: 15, color: "#06444a", bold: true },
        { key: "validUntil", x: 576, y: 1090, maxW: 358, fontSize: 24, minFontSize: 15, color: "#06444a", bold: true },
    ],
};

export const CUSTOM_CARD_LAYOUTS: Record<CustomCardType, CardTemplateLayout> = {
    SEVAK: SEVAK_LAYOUT,
    OFFICIAL: OFFICIAL_LAYOUT,
    MEMBER_CARD: MEMBER_CARD_LAYOUT,
    VOLUNTEER: VOLUNTEER_LAYOUT,
    STAFF: STAFF_LAYOUT,
};

export function isCustomCardType(value: string): value is CustomCardType {
    return value in CUSTOM_CARD_LAYOUTS;
}

export function getCustomCardLayout(type: CustomCardType): CardTemplateLayout {
    return CUSTOM_CARD_LAYOUTS[type];
}

export function getCustomCardLabel(type: string): string {
    if (isCustomCardType(type)) return CUSTOM_CARD_LAYOUTS[type].label;
    return "Member";
}

export function formatShortCardDate(value: string | Date): string {
    const date = typeof value === "string" ? new Date(value) : value;
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatCustomCardNumber(type: CustomCardType, seq: number): string {
    const prefix = getCustomCardLayout(type).prefix;
    return `${prefix}${String(seq).padStart(3, "0")}`;
}

export function parseCustomCardSequence(type: CustomCardType, cardNumber: string): number {
    const escapedPrefix = getCustomCardLayout(type).prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = new RegExp(`^${escapedPrefix}(\\d+)$`).exec(cardNumber.trim());
    if (!match) return 0;
    const parsed = Number.parseInt(match[1], 10);
    return Number.isFinite(parsed) ? parsed : 0;
}

export function defaultExpiryForCardType(type: CustomCardType): string {
    if (type === "SEVAK") return "2027-03-31";
    const date = new Date();
    date.setFullYear(date.getFullYear() + 1);
    return date.toISOString().slice(0, 10);
}

export function sanitizeCardFileName(value: string): string {
    const cleaned = value.trim().replace(/[^a-zA-Z0-9_-]+/g, "_").replace(/^_+|_+$/g, "");
    return cleaned.slice(0, 60) || "ID_Card";
}
