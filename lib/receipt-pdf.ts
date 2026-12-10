import "server-only";
import { readFile } from "fs/promises";
import path from "path";
import { amountToWords } from "@/lib/utils";
import { getReceiptPaymentMark } from "@/lib/receipt-payment-mark";
import type { DonationPaymentMode, DonationSource } from "@/types";

export type ReceiptPdfData = {
    receiptNumber: string;
    donorName: string;
    donorEmail: string;
    donorPhone?: string | null;
    donorPAN?: string | null;
    wants80G?: boolean;
    amount: number;
    purpose?: string | null;
    source: DonationSource;
    paymentMode?: DonationPaymentMode | null;
    transactionId?: string | null;
    date: Date;
};

// The printed receipt is 1672 x 941 pixels. Keep its aspect ratio on an A4 landscape page.
const TEMPLATE_WIDTH = 1672;
const TEMPLATE_HEIGHT = 941;
const PAGE_WIDTH = 297;
const PAGE_HEIGHT = 210;
const SCALE = PAGE_WIDTH / TEMPLATE_WIDTH;
const TOP = (PAGE_HEIGHT - TEMPLATE_HEIGHT * SCALE) / 2;

export async function generateReceiptPdfBuffer(receiptData: ReceiptPdfData): Promise<Buffer> {
    const { jsPDF } = await import("jspdf");
    const template = await readFile(path.join(process.cwd(), "public", "Watermark-Free Nirashray Donation Receipt.png"));
    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const x = (pixels: number) => pixels * SCALE;
    const y = (pixels: number) => TOP + pixels * SCALE;

    pdf.addImage(`data:image/png;base64,${template.toString("base64")}`, "PNG", 0, TOP, PAGE_WIDTH, TEMPLATE_HEIGHT * SCALE);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(24, 24, 24);

    // Each value sits just above its preprinted underline. Shrink long values to the field width.
    const write = (value: string | null | undefined, left: number, baseline: number, right: number, size = 11) => {
        const content = value?.trim();
        if (!content) return;
        pdf.setFontSize(size);
        while (pdf.getTextWidth(content) > x(right - left) && size > 7) {
            size -= 0.25;
            pdf.setFontSize(size);
        }
        let fitted = content;
        while (pdf.getTextWidth(fitted) > x(right - left) && fitted.length > 1) {
            fitted = `${fitted.slice(0, -4).trimEnd()}...`;
        }
        pdf.text(fitted, x(left), y(baseline));
    };

    // The artwork includes a fixed DON-2026- prefix. Use its blank suffix for 2026 receipts.
    const prefix = "DON-2026-";
    if (receiptData.receiptNumber.startsWith(prefix)) {
        write(receiptData.receiptNumber.slice(prefix.length), 371, 342, 550);
    } else {
        // Older or future receipt numbers must show their actual year.
        pdf.setFillColor(255, 252, 234);
        pdf.rect(x(252), y(317), x(305), x(31), "F");
        write(receiptData.receiptNumber, 256, 342, 550);
    }

    // Clear the placeholder underscores inside the date box before adding the date.
    pdf.setFillColor(254, 250, 232);
    pdf.rect(x(1300), y(320), x(236), x(29), "F");
    const date = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }).format(receiptData.date).replaceAll("/", " / ");
    write(date, 1309, 342, 1533);

    const showPAN = receiptData.wants80G === true && Boolean(receiptData.donorPAN);
    write(receiptData.donorName, 286, 456, showPAN ? 1190 : 1515, 11.5);
    if (showPAN) write(`PAN: ${receiptData.donorPAN}`, 1210, 456, 1515, 10.5);
    write(receiptData.donorPhone, 309, 499, 810);
    write(receiptData.donorEmail, 922, 499, 1515);
    write(receiptData.purpose || "General Donation", 362, 542, 1515);

    const paiseTotal = Math.round(receiptData.amount * 100);
    const rupees = Math.floor(paiseTotal / 100);
    const paise = paiseTotal % 100;
    const amount = new Intl.NumberFormat("en-IN", { minimumFractionDigits: paise ? 2 : 0, maximumFractionDigits: 2 }).format(receiptData.amount);
    write(amount, 369, 584, 627, 12);
    const rupeeWords = amountToWords(rupees).replace(/ Rupees Only$/, "");
    const words = paise ? `${rupeeWords} and ${amountToWords(paise).replace(/ Rupees Only$/, "")} Paise Only` : `${rupeeWords} Only`;
    write(words, 411, 626, 1515, 11);

    const paymentMark = getReceiptPaymentMark(receiptData.source, receiptData.paymentMode ?? null);
    const checkX = paymentMark === "CASH" ? 333
        : paymentMark === "UPI_ONLINE" ? 458
            : paymentMark === "BANK_TRANSFER" ? 655
                : paymentMark === "CHEQUE" ? 867
                    : null;
    if (checkX !== null) write("X", checkX, 667, checkX + 18, 10);
    if (paymentMark === "CARD") write("[X] Card", 992, 667, 1138, 9);
    if (paymentMark === "OTHER") write("[X] Other", 992, 667, 1138, 9);
    write(receiptData.transactionId, 400, 709, 1123, 10.5);

    // The artwork states 80G eligibility. Replace that line when the donor did not request it.
    if (!receiptData.wants80G) {
        pdf.setFillColor(255, 247, 216);
        pdf.setDrawColor(194, 154, 68);
        pdf.setLineWidth(0.18);
        pdf.roundedRect(x(126), y(735), x(920), x(32), 1, 1, "FD");
        write("Donation received. Section 80G tax deduction was not requested.", 143, 758, 1029, 9);
    }

    return Buffer.from(pdf.output("arraybuffer"));
}
