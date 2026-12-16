import type { RefObject } from "react";
import { getInitials } from "@/lib/utils";
import {
  formatCardDateLabel,
  getIDCardPreviewDimensions,
  ID_CARD_GEOMETRY,
} from "@/logic/id-card-export";

export interface IDCardPreviewProps {
  previewRef: RefObject<HTMLDivElement | null>;
  fullName: string;
  memberId: string;
  email: string;
  address: string;
  phone: string;
  photoUrl: string | null;
  qrCodeData: string | null;
  adminSignature: string;
  joinDate: string;
  expiryDate: string;
  addressTop?: number;
  photoCrossOrigin?: "anonymous";
  labelClassName?: string;
}

function FrontCard(props: Omit<IDCardPreviewProps, "previewRef" | "joinDate" | "expiryDate" | "labelClassName">) {
  const { CARD_W, CARD_H } = ID_CARD_GEOMETRY;
  const fields = [
    { top: 525, value: props.fullName || "-", fs: 26, fw: 700, mono: false, ml: false },
    { top: 588, value: props.memberId || "-", fs: 24, fw: 700, mono: true, ml: false },
    { top: 653, value: props.email || "-", fs: 22, fw: 600, mono: false, ml: false },
    { top: props.addressTop ?? 715, value: props.address || "-", fs: 22, fw: 600, mono: false, ml: true },
    { top: 783, value: props.phone || "-", fs: 24, fw: 700, mono: false, ml: false },
  ];

  return (
    <div style={{ width: CARD_W, height: CARD_H, position: "relative", overflow: "hidden", flexShrink: 0, fontFamily: "Arial, Helvetica, sans-serif" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/id-card-front-bg.png" alt="" crossOrigin="anonymous" style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "fill" }} />
      <div style={{ position: "absolute", top: 280, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26 }}>
        <div style={{ width: 160, height: 190, borderRadius: 13, overflow: "hidden", border: "4px solid #fff", boxShadow: "0 4px 18px rgba(0,0,0,0.18)", background: "#f2dece", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {props.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={props.photoUrl} alt="" crossOrigin={props.photoCrossOrigin} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <span style={{ fontSize: 46, fontWeight: 800, color: "#7c2d12" }}>{getInitials(props.fullName || "Member")}</span>
          )}
        </div>
        <div style={{ width: 150, height: 150, borderRadius: 13, background: "#fff", border: "3px solid #ddc9b4", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, padding: 5, boxShadow: "0 4px 18px rgba(0,0,0,0.10)" }}>
          {props.qrCodeData ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={props.qrCodeData} alt="QR" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          ) : (
            <span style={{ fontSize: 10, color: "#aaa" }}>QR N/A</span>
          )}
        </div>
      </div>
      {fields.map(({ top, value, fs, fw, mono, ml }) => (
        <div key={top} style={{ position: "absolute", top, left: 182, right: 22, overflow: "hidden" }}>
          <span style={{ fontSize: fs, fontWeight: fw, color: "#2c1008", fontFamily: mono ? "monospace" : "Arial, Helvetica, sans-serif", lineHeight: ml ? 1.25 : 1, display: "block", whiteSpace: ml ? "normal" : "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {value}
          </span>
        </div>
      ))}
      {props.adminSignature && (
        <div style={{ position: "absolute", bottom: 150, right: 34, width: 162, height: 48, display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={props.adminSignature} alt="signature" crossOrigin="anonymous" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
        </div>
      )}
    </div>
  );
}

function BackCard({ joinDate, expiryDate }: { joinDate: string; expiryDate: string }) {
  const { CARD_W, CARD_H } = ID_CARD_GEOMETRY;
  const join = formatCardDateLabel(joinDate);
  const expiry = formatCardDateLabel(expiryDate);

  return (
    <div style={{ width: CARD_W, height: CARD_H, position: "relative", overflow: "hidden", flexShrink: 0, fontFamily: "Arial, Helvetica, sans-serif" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/id-card-back-bg.png" alt="" crossOrigin="anonymous" style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "fill" }} />
      <div style={{ position: "absolute", top: 542, left: 268 }}>
        <span style={{ fontSize: 21, fontWeight: 700, color: "#2c1008", whiteSpace: "nowrap", fontFamily: "Arial, Helvetica, sans-serif" }}>{join}</span>
      </div>
      <div style={{ position: "absolute", top: 591, left: 268 }}>
        <span style={{ fontSize: 21, fontWeight: 700, color: "#2c1008", whiteSpace: "nowrap", fontFamily: "Arial, Helvetica, sans-serif" }}>{expiry}</span>
      </div>
    </div>
  );
}

/** Scaled dual-sided ID card preview container used for both member and offline cards. */
export function IDCardPreviewCanvas({ previewRef, ...props }: IDCardPreviewProps) {
  const { CARD_H, GAP, COMBINED_W } = ID_CARD_GEOMETRY;
  const { scale, previewW, previewH, cardScaledW, gapScaledW } = getIDCardPreviewDimensions();

  return (
    <>
      <div style={{ width: previewW, height: previewH, overflow: "hidden", borderRadius: 16, position: "relative" }} className="shadow-2xl shadow-amber-900/20 mx-auto">
        <div ref={previewRef} style={{ width: COMBINED_W, height: CARD_H, transform: `scale(${scale})`, transformOrigin: "top left", display: "flex", gap: GAP, background: "#f5f0eb", fontFamily: "Arial, Helvetica, sans-serif" }}>
          <FrontCard
            fullName={props.fullName}
            memberId={props.memberId}
            email={props.email}
            address={props.address}
            phone={props.phone}
            photoUrl={props.photoUrl}
            qrCodeData={props.qrCodeData}
            adminSignature={props.adminSignature}
            addressTop={props.addressTop}
            photoCrossOrigin={props.photoCrossOrigin}
          />
          <BackCard joinDate={props.joinDate} expiryDate={props.expiryDate} />
        </div>
      </div>
      <div style={{ width: previewW }} className={props.labelClassName || "flex mx-auto"}>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center" style={{ width: cardScaledW }}>Front</p>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center" style={{ width: cardScaledW, marginLeft: gapScaledW }}>Back</p>
      </div>
    </>
  );
}
