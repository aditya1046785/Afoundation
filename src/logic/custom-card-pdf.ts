import { readFile } from "fs/promises";
import path from "path";
import type { jsPDF } from "jspdf";
import {
    CUSTOM_CARD_SIZE,
    formatShortCardDate,
    getCustomCardLayout,
    type CardFieldBox,
    type CardTemplateLayout,
} from "@/logic/custom-card-layout";
import { isAllowedPhotoUrl, type CustomCardType } from "@/schemas/id-cards";
import { getInitials } from "@/lib/utils";

export type CustomCardPdfData = {
    cardType: CustomCardType;
    cardNumber: string;
    fullName: string;
    phone: string;
    bloodGroup?: string | null;
    designation?: string | null;
    expiryDate: Date | string;
    photoUrl?: string | null;
    qrCodeData?: string | null;
};

// Standard vertical CR80-inspired portrait sheet preserving the 1024x1536 aspect ratio (2:3).
const PAGE_W = 86;
const PAGE_H = 129;
const SCALE = PAGE_W / CUSTOM_CARD_SIZE.width;
const MAX_REMOTE_PHOTO_BYTES = 2 * 1024 * 1024;

function hexToRgb(hex: string): [number, number, number] {
    const clean = hex.replace("#", "");
    return [
        Number.parseInt(clean.slice(0, 2), 16),
        Number.parseInt(clean.slice(2, 4), 16),
        Number.parseInt(clean.slice(4, 6), 16),
    ];
}

function detectImageFormat(dataUrl: string): "JPEG" | "PNG" | "WEBP" {
    if (dataUrl.startsWith("data:image/png")) return "PNG";
    if (dataUrl.startsWith("data:image/webp")) return "WEBP";
    return "JPEG";
}

async function resolvePhotoDataUrl(photoUrl: string | null | undefined): Promise<string | null> {
    if (!photoUrl || !isAllowedPhotoUrl(photoUrl)) return null;
    if (photoUrl.startsWith("data:image/")) return photoUrl;
    try {
        const res = await fetch(photoUrl, { signal: AbortSignal.timeout(5000) });
        if (!res.ok) return null;
        const type = res.headers.get("content-type") || "";
        if (!/^image\/(jpeg|jpg|png|webp)$/i.test(type)) return null;
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.byteLength === 0 || buf.byteLength > MAX_REMOTE_PHOTO_BYTES) return null;
        return `data:${type.split(";")[0]};base64,${buf.toString("base64")}`;
    } catch {
        return null;
    }
}

function writeFittedField(pdf: jsPDF, box: CardFieldBox, rawValue: string) {
    const content = rawValue.trim();
    if (!content) return;
    const maxMm = box.maxW * SCALE;
    let size = box.fontSize * SCALE * 2.83465;
    const minSize = box.minFontSize * SCALE * 2.83465;
    pdf.setFont("helvetica", box.bold ? "bold" : "normal");
    pdf.setTextColor(...hexToRgb(box.color));
    pdf.setFontSize(size);
    while (pdf.getTextWidth(content) > maxMm && size > minSize) {
        size -= 0.4;
        pdf.setFontSize(size);
    }
    let fitted = content;
    while (pdf.getTextWidth(fitted) > maxMm && fitted.length > 2) {
        fitted = `${fitted.slice(0, -4).trimEnd()}...`;
    }
    pdf.text(fitted, box.x * SCALE, box.y * SCALE);
}

function drawPhotoOrInitials(pdf: jsPDF, layout: CardTemplateLayout, photoDataUrl: string | null, name: string) {
    const { x, y, w, h, radius } = layout.photo;
    const px = x * SCALE;
    const py = y * SCALE;
    const pw = w * SCALE;
    const ph = h * SCALE;
    const r = radius * SCALE;

    pdf.saveGraphicsState();
    pdf.roundedRect(px, py, pw, ph, r, r, null);
    pdf.clip();
    pdf.discardPath();

    pdf.setFillColor(...hexToRgb(layout.initialsBg));
    pdf.rect(px, py, pw, ph, "F");

    let renderedPhoto = false;
    if (photoDataUrl) {
        try {
            const props = pdf.getImageProperties(photoDataUrl);
            const targetRatio = pw / ph;
            const imgRatio = props.width / props.height;
            let drawW = pw;
            let drawH = ph;
            let drawX = px;
            let drawY = py;
            if (imgRatio > targetRatio) {
                drawW = ph * imgRatio;
                drawX = px - (drawW - pw) / 2;
            } else {
                drawH = pw / imgRatio;
                drawY = py - (drawH - ph) / 2;
            }
            pdf.addImage(photoDataUrl, detectImageFormat(photoDataUrl), drawX, drawY, drawW, drawH, undefined, "FAST");
            renderedPhoto = true;
        } catch {
            // Fall through to initials if image bytes cannot be decoded by jsPDF.
        }
    }
    if (!renderedPhoto) {
        const initials = getInitials(name || "NF") || "NF";
        pdf.setTextColor(...hexToRgb(layout.initialsColor));
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(22);
        pdf.text(initials, px + pw / 2, py + ph / 2 + 2.5, { align: "center" });
    }
    pdf.restoreGraphicsState();
}

function drawQrCode(pdf: jsPDF, layout: CardTemplateLayout, qrCodeData: string | null | undefined) {
    if (!layout.qr || !qrCodeData) return;
    const { x, y, w, h, radius } = layout.qr;
    const qx = x * SCALE;
    const qy = y * SCALE;
    const qw = w * SCALE;
    const qh = h * SCALE;
    const r = radius * SCALE;

    pdf.saveGraphicsState();
    pdf.roundedRect(qx, qy, qw, qh, r, r, null);
    pdf.clip();
    pdf.discardPath();
    pdf.setFillColor(255, 255, 255);
    pdf.rect(qx, qy, qw, qh, "F");
    try {
        const pad = 1.0;
        const size = Math.max(1, Math.min(qw, qh) - pad * 2);
        const drawX = qx + (qw - size) / 2;
        const drawY = qy + (qh - size) / 2;
        pdf.addImage(qrCodeData, "PNG", drawX, drawY, size, size);
    } catch {
        // Leave clean white frame if QR image cannot be rendered.
    }
    pdf.restoreGraphicsState();
}

export async function generateCustomIDCardPdfBuffer(data: CustomCardPdfData): Promise<Buffer> {
    const { jsPDF } = await import("jspdf");
    const layout = getCustomCardLayout(data.cardType);
    const frontPath = path.join(process.cwd(), "public", layout.frontSrc.replace(/^\/+/, ""));
    const backPromise = layout.backSrc
        ? readFile(path.join(process.cwd(), "public", layout.backSrc.replace(/^\/+/, "")))
        : Promise.resolve(null);
    const [frontBuf, backBuf, photoDataUrl] = await Promise.all([
        readFile(frontPath),
        backPromise,
        resolvePhotoDataUrl(data.photoUrl),
    ]);

    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: [PAGE_W, PAGE_H] });
    pdf.addImage(`data:image/jpeg;base64,${frontBuf.toString("base64")}`, "JPEG", 0, 0, PAGE_W, PAGE_H);
    drawPhotoOrInitials(pdf, layout, photoDataUrl, data.fullName);

    const values: Record<CardFieldBox["key"], string> = {
        designation: data.designation || "",
        name: data.fullName,
        cardNumber: data.cardNumber,
        bloodGroup: data.bloodGroup || "—",
        phone: data.phone,
        validUntil: formatShortCardDate(data.expiryDate),
    };
    for (const box of layout.fields) {
        writeFittedField(pdf, box, values[box.key]);
    }
    drawQrCode(pdf, layout, data.qrCodeData);

    if (backBuf) {
        pdf.addPage([PAGE_W, PAGE_H], "portrait");
        pdf.addImage(`data:image/jpeg;base64,${backBuf.toString("base64")}`, "JPEG", 0, 0, PAGE_W, PAGE_H);
    }

    return Buffer.from(pdf.output("arraybuffer"));
}
