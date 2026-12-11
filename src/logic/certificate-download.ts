import { jsPDF } from "jspdf";
import { CERTIFICATE_CONFIG } from "@/config/certificateConfig";
import { formatCertificateDate } from "@/lib/utils";
import { fontStyleFromWeight, toRgbArray } from "@/src/logic/document-export";

export type GeneratedCertificateData = {
    memberName: string;
    issueDate: string | Date;
    certificateNo: string;
};

async function loadImageDataUrl(src: string): Promise<string> {
    return await new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    reject(new Error("Unable to prepare certificate image"));
                    return;
                }
                ctx.drawImage(img, 0, 0);
                resolve(canvas.toDataURL("image/png"));
            } catch (error) {
                reject(error);
            }
        };
        img.onerror = () => reject(new Error(`Unable to load image: ${src}`));
        img.src = src;
    });
}

export async function downloadConfiguredCertificatePdf(certificateData: GeneratedCertificateData): Promise<void> {
    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const widthMm = CERTIFICATE_CONFIG.page.widthMm;
    const heightMm = CERTIFICATE_CONFIG.page.heightMm;

    try {
        const bg = await loadImageDataUrl(CERTIFICATE_CONFIG.backgroundImage);
        pdf.addImage(bg, "PNG", 0, 0, widthMm, heightMm);
    } catch {
        pdf.setFillColor(255, 255, 255);
        pdf.rect(0, 0, widthMm, heightMm, "F");
    }

    const fields = {
        memberName: certificateData.memberName,
        issueDate: `Date: ${formatCertificateDate(certificateData.issueDate)}`,
        certificateNo: `Cert. No: ${certificateData.certificateNo}`,
    } as const;

    Object.entries(fields).forEach(([fieldName, value]) => {
        const cfg = CERTIFICATE_CONFIG.text[fieldName as keyof typeof CERTIFICATE_CONFIG.text];
        const x = (cfg.leftPercent / 100) * widthMm;
        const y = (cfg.topPercent / 100) * heightMm;
        const maxWidth = (cfg.maxWidthPercent / 100) * widthMm;
        const [r, g, b] = toRgbArray(cfg.color);

        pdf.setFont(cfg.pdfFontFamily || "times", cfg.pdfFontStyle || fontStyleFromWeight(cfg.fontWeight));
        pdf.setFontSize(cfg.pdfFontSizePt || Math.round(cfg.fontSizePx * 0.75));
        pdf.setTextColor(r, g, b);
        pdf.text(String(value), x, y, {
            align: cfg.textAlign as "left" | "center" | "right",
            maxWidth,
        });
    });

    pdf.save(`Certificate-${certificateData.certificateNo}.pdf`);
}
