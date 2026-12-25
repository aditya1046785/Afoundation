"use client";

import { useState } from "react";
import { getInitials } from "@/lib/utils";
import {
    CUSTOM_CARD_SIZE,
    formatShortCardDate,
    getCustomCardLayout,
    type CardFieldBox,
} from "@/logic/custom-card-layout";
import type { CustomCardType } from "@/schemas/id-cards";

export type CustomIDCardPreviewProps = {
    cardType: CustomCardType;
    cardNumber: string;
    fullName: string;
    phone: string;
    bloodGroup?: string;
    designation?: string;
    expiryDate: string;
    photoUrl?: string | null;
    qrCodeData?: string | null;
};

const pct = (value: number, total: number) => `${(value / total) * 100}%`;

function computeFieldSize(box: CardFieldBox, text: string): number {
    const len = text.trim().length;
    if (len <= 18) return box.fontSize;
    const scaled = box.fontSize * (18 / len) * 1.15;
    return Math.max(box.minFontSize, Math.min(box.fontSize, scaled));
}

function CardFrontFace(props: CustomIDCardPreviewProps) {
    const layout = getCustomCardLayout(props.cardType);
    const { width, height } = CUSTOM_CARD_SIZE;
    const values: Record<CardFieldBox["key"], string> = {
        designation: props.designation || "",
        name: props.fullName || "",
        cardNumber: props.cardNumber || "AUTO",
        bloodGroup: props.bloodGroup || "—",
        phone: props.phone || "",
        validUntil: formatShortCardDate(props.expiryDate),
    };
    const initials = getInitials(props.fullName || "NF") || "NF";

    return (
        <div
            className="relative w-full overflow-hidden rounded-xl shadow-lg bg-white"
            style={{ aspectRatio: `${width} / ${height}`, containerType: "inline-size" }}
        >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={layout.frontSrc} alt={`${layout.label} Front`} className="h-full w-full object-fill select-none" />
            <div
                className="absolute overflow-hidden flex items-center justify-center"
                style={{
                    left: pct(layout.photo.x, width),
                    top: pct(layout.photo.y, height),
                    width: pct(layout.photo.w, width),
                    height: pct(layout.photo.h, height),
                    borderRadius: `${(layout.photo.radius / width) * 100}cqw`,
                    backgroundColor: layout.initialsBg,
                }}
            >
                {props.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={props.photoUrl} alt="Photo" className="h-full w-full object-cover" />
                ) : (
                    <span className="font-bold tracking-wide" style={{ color: layout.initialsColor, fontSize: "9cqw" }}>
                        {initials}
                    </span>
                )}
            </div>
            {layout.fields.map((box) => {
                const value = values[box.key];
                const fontCqw = (computeFieldSize(box, value) / width) * 100;
                return (
                    <span
                        key={box.key}
                        className="absolute whitespace-nowrap overflow-hidden text-ellipsis leading-none"
                        style={{
                            left: pct(box.x, width),
                            top: pct(box.y, height),
                            maxWidth: pct(box.maxW, width),
                            transform: "translateY(-82%)",
                            fontSize: `${fontCqw}cqw`,
                            fontWeight: box.bold ? 700 : 400,
                            color: box.color,
                            fontFamily: "Arial, Helvetica, sans-serif",
                        }}
                    >
                        {value}
                    </span>
                );
            })}
            {layout.qr && (
                <div
                    className="absolute bg-white flex items-center justify-center overflow-hidden p-[1.2%]"
                    style={{
                        left: pct(layout.qr.x, width),
                        top: pct(layout.qr.y, height),
                        width: pct(layout.qr.w, width),
                        height: pct(layout.qr.h, height),
                        borderRadius: `${(layout.qr.radius / width) * 100}cqw`,
                    }}
                >
                    {props.qrCodeData ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={props.qrCodeData} alt="QR" className="h-full w-full object-contain" />
                    ) : (
                        <span className="font-semibold text-slate-400" style={{ fontSize: "2.8cqw" }}>QR</span>
                    )}
                </div>
            )}
        </div>
    );
}

function CardBackFace({ cardType }: { cardType: CustomCardType }) {
    const layout = getCustomCardLayout(cardType);
    if (!layout.backSrc) return null;
    const { width, height } = CUSTOM_CARD_SIZE;
    return (
        <div
            className="relative w-full overflow-hidden rounded-xl shadow-lg bg-white"
            style={{ aspectRatio: `${width} / ${height}` }}
        >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={layout.backSrc} alt={`${layout.label} Back`} className="h-full w-full object-fill select-none" />
        </div>
    );
}

export function CustomIDCardPreview(props: CustomIDCardPreviewProps) {
    const [side, setSide] = useState<"front" | "back">("front");
    const hasBack = Boolean(getCustomCardLayout(props.cardType).backSrc);

    if (!hasBack) {
        return (
            <div className="mx-auto w-full max-w-[380px] space-y-1.5">
                <CardFrontFace {...props} />
                <p className="text-center text-[11px] font-semibold uppercase tracking-widest text-slate-400">Front</p>
            </div>
        );
    }

    return (
        <div className="space-y-3 w-full">
            <div className="flex justify-center gap-2 lg:hidden">
                {(["front", "back"] as const).map((tab) => (
                    <button
                        key={tab}
                        type="button"
                        onClick={() => setSide(tab)}
                        className={`min-h-10 rounded-full px-5 text-sm font-semibold transition-colors ${
                            side === tab ? "bg-[#023727] text-white" : "bg-white text-slate-600 border border-slate-200"
                        }`}
                    >
                        {tab === "front" ? "Front" : "Back"}
                    </button>
                ))}
            </div>
            <div className="mx-auto max-w-[360px] lg:hidden">
                {side === "front" ? <CardFrontFace {...props} /> : <CardBackFace cardType={props.cardType} />}
            </div>
            <div className="hidden lg:grid lg:grid-cols-2 lg:gap-4">
                <div className="space-y-1.5">
                    <CardFrontFace {...props} />
                    <p className="text-center text-[11px] font-semibold uppercase tracking-widest text-slate-400">Front</p>
                </div>
                <div className="space-y-1.5">
                    <CardBackFace cardType={props.cardType} />
                    <p className="text-center text-[11px] font-semibold uppercase tracking-widest text-slate-400">Back</p>
                </div>
            </div>
        </div>
    );
}
