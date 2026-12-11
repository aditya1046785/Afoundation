import {
    getInitialsFromName,
    sanitizePdfFileName,
    type MemberIDCardPDFData,
} from "@/src/logic/document-export";

export type { MemberIDCardPDFData };

/**
 * Download ID card as PDF
 * Captures a DOM element and converts to PDF
 */
export async function downloadIDCardPDF(elementId: string, memberName: string): Promise<void> {
    const { toPng } = await import("html-to-image");
    const { jsPDF } = await import("jspdf");

    const element = document.getElementById(elementId);
    if (!element) throw new Error("Element not found");

    const imgData = await toPng(element as HTMLElement, {
        pixelRatio: 3,
        cacheBust: true,
        backgroundColor: "#ffffff",
    });

    // ID card dimensions: 85.6mm x 53.98mm (landscape)
    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: [85.6, 53.98] });
    pdf.addImage(imgData, "PNG", 0, 0, 85.6, 53.98);
    pdf.save(`ID-Card-${memberName.replace(/\s+/g, "-")}.pdf`);
}

/**
 * Download member ID card as PDF.
 *
 * This avoids html2canvas so the export does not break on modern CSS color
 * functions such as lab()/oklch() used elsewhere in the app.
 */
export async function downloadMemberIDCardPDF(data: MemberIDCardPDFData): Promise<void> {
    const { jsPDF } = await import("jspdf");

    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: [54, 86] });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const orange: [number, number, number] = [249, 115, 22];
    const orangeSoft: [number, number, number] = [254, 215, 170];
    const dark: [number, number, number] = [15, 23, 42];
    const slate: [number, number, number] = [100, 116, 139];
    const light: [number, number, number] = [248, 250, 252];
    const border: [number, number, number] = [229, 231, 235];

    const badgeText = data.membershipType?.trim() || "MEMBER";
    const initials = (data.initials || getInitialsFromName(data.memberName)).toUpperCase();
    const safeFileName = sanitizePdfFileName(data.memberName);

    const nameFontSize = Math.max(8.8, Math.min(11.5, 12.5 - Math.max(0, data.memberName.length - 14) * 0.18));
    const emailFontSize = Math.max(4.6, Math.min(5.4, 5.4 - Math.max(0, data.memberEmail.length - 20) * 0.02));

    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, pageWidth, pageHeight, "F");
    pdf.setDrawColor(...orange);
    pdf.setLineWidth(1.2);
    pdf.roundedRect(1.3, 1.3, pageWidth - 2.6, pageHeight - 2.6, 3, 3, "S");

    pdf.setFillColor(...dark);
    pdf.roundedRect(2.2, 2.2, pageWidth - 4.4, 14.5, 3, 3, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8.4);
    pdf.text("NIRASHRAY FOUNDATION", pageWidth / 2, 8.0, { align: "center" });
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(4.5);
    pdf.setTextColor(203, 213, 225);
    pdf.text("Official Member Identity Card", pageWidth / 2, 12.8, { align: "center" });

    pdf.setFillColor(251, 146, 60);
    const badgeWidth = Math.min(Math.max(pdf.getTextWidth(badgeText) + 7, 17), pageWidth - 12);
    pdf.roundedRect((pageWidth - badgeWidth) / 2, 16.4, badgeWidth, 4.4, 2.2, 2.2, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(4.2);
    pdf.text(badgeText.toUpperCase(), pageWidth / 2, 19.4, { align: "center" });

    pdf.setFillColor(...orangeSoft);
    pdf.circle(pageWidth / 2, 33.0, 9.8, "F");
    pdf.setDrawColor(255, 255, 255);
    pdf.setLineWidth(1.0);
    pdf.circle(pageWidth / 2, 33.0, 9.8, "S");
    pdf.setTextColor(124, 45, 18);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(13);
    pdf.text(initials, pageWidth / 2, 36.8, { align: "center" });

    pdf.setTextColor(...dark);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(nameFontSize);
    pdf.text(data.memberName, pageWidth / 2, 45.2, { align: "center", maxWidth: pageWidth - 8 });

    pdf.setTextColor(...slate);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(emailFontSize);
    pdf.text(data.memberEmail, pageWidth / 2, 49.4, { align: "center", maxWidth: pageWidth - 8 });

    pdf.setFillColor(...light);
    pdf.setDrawColor(...border);
    pdf.setLineWidth(0.3);
    pdf.roundedRect(3.5, 52.8, pageWidth - 7, 14.8, 2.5, 2.5, "FD");

    const writeDetail = (x: number, y: number, label: string, value: string) => {
        pdf.setTextColor(107, 114, 128);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(4.0);
        pdf.text(label.toUpperCase(), x, y);
        pdf.setTextColor(17, 24, 39);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(5.1);
        pdf.text(value, x, y + 3.8, { maxWidth: 19.0 });
    };

    writeDetail(5.0, 56.8, "Member ID", data.memberId);
    writeDetail(29.0, 56.8, "Card No", data.cardNumber);
    writeDetail(5.0, 62.0, "Joined", data.joinDate);
    writeDetail(29.0, 62.0, "Valid Until", data.expiryDate);

    pdf.setTextColor(55, 65, 81);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(4.4);
    pdf.text("Scan to verify membership", pageWidth / 2, 68.8, { align: "center" });

    if (data.qrCodeData) {
        pdf.setFillColor(255, 255, 255);
        pdf.setDrawColor(...border);
        pdf.setLineWidth(0.4);
        pdf.roundedRect(20.8, 69.6, 12.4, 12.4, 1.4, 1.4, "FD");
        try {
            pdf.addImage(data.qrCodeData, "PNG", 21.4, 70.2, 11.2, 11.2);
        } catch {
            pdf.setTextColor(...slate);
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(4.0);
            pdf.text("QR unavailable", pageWidth / 2, 75.8, { align: "center" });
        }
    } else {
        pdf.setTextColor(...slate);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(4.0);
        pdf.text("QR unavailable", pageWidth / 2, 75.8, { align: "center" });
    }

    pdf.setDrawColor(...border);
    pdf.setLineWidth(0.3);
    pdf.line(6, pageHeight - 5.0, pageWidth - 6, pageHeight - 5.0);
    pdf.setTextColor(...slate);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(4.1);
    pdf.text("Digital Member Identity Card", pageWidth / 2, pageHeight - 1.8, { align: "center" });

    pdf.save(`ID-Card-${safeFileName}.pdf`);
}
