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
    backSrc: string;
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
    photo: { x: 230, y: 646, w: 270, h: 300, radius: 28 },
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
    photo: { x: 733, y: 174, w: 201, h: 295, radius: 18 },
    initialsBg: "#0f4232",
    initialsColor: "#f3e3b4",
    qr: { x: 113, y: 1116, w: 224, h: 221, radius: 23 },
    fields: [
        { key: "designation", x: 372, y: 710, maxW: 525, fontSize: 28, minFontSize: 17, color: "#063b2b", bold: true },
        { key: "name", x: 372, y: 794, maxW: 525, fontSize: 30, minFontSize: 18, color: "#0c221b", bold: true },
        { key: "cardNumber", x: 372, y: 879, maxW: 525, fontSize: 28, minFontSize: 18, color: "#063b2b", bold: true },
        { key: "phone", x: 372, y: 963, maxW: 525, fontSize: 28, minFontSize: 18, color: "#0c221b", bold: true },
        { key: "validUntil", x: 372, y: 1047, maxW: 525, fontSize: 28, minFontSize: 18, color: "#0c221b", bold: true },
    ],
};

export function getCustomCardLayout(type: CustomCardType): CardTemplateLayout {
    return type === "OFFICIAL" ? OFFICIAL_LAYOUT : SEVAK_LAYOUT;
}

export function formatShortCardDate(value: string | Date): string {
    const date = typeof value === "string" ? new Date(value) : value;
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatCustomCardNumber(type: CustomCardType, seq: number): string {
    const prefix = type === "OFFICIAL" ? OFFICIAL_LAYOUT.prefix : SEVAK_LAYOUT.prefix;
    return `${prefix}${String(seq).padStart(3, "0")}`;
}

export function parseCustomCardSequence(type: CustomCardType, cardNumber: string): number {
    const pattern = type === "OFFICIAL" ? /^NF-O-(\d+)$/ : /^NF-(\d+)$/;
    const match = pattern.exec(cardNumber.trim());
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
