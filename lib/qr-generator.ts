/**
 * QR Code generation utility using the 'qrcode' library
 * Generates QR codes as data URLs (base64)
 */

/**
 * Generate a QR code data URL for a member verification
 */
export async function generateMemberQRCode(memberId: string): Promise<string> {
    const QRCode = await import("qrcode");
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const data = `${appUrl}/verify/${encodeURIComponent(memberId)}`;

    return QRCode.toDataURL(data, {
        errorCorrectionLevel: "H",
        width: 300,
        color: {
            dark: "#000000",
            light: "#FFFFFF",
        },
    });
}

/**
 * Generate a QR code data URL for a certificate verification
 */
export async function generateCertificateQRCode(certNo: string): Promise<string> {
    const QRCode = await import("qrcode");
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const data = `${appUrl}/verify/cert/${encodeURIComponent(certNo)}`;

    return QRCode.toDataURL(data, {
        errorCorrectionLevel: "H",
        width: 300,
        color: {
            dark: "#000000",
            light: "#FFFFFF",
        },
    });
}

/**
 * Generate a QR code data URL that directly opens the public Verify Documents page.
 */
export async function generateVerifyCardQRCode(cardNumber: string, baseUrl?: string): Promise<string> {
    const QRCode = await import("qrcode");
    const origin = (baseUrl || process.env.NEXT_PUBLIC_APP_URL || process.env.AUTH_URL || "http://localhost:3000")
        .replace(/\/+$/, "");

    const data = `${origin}/verify?type=card&ref=${encodeURIComponent(cardNumber)}`;

    return QRCode.toDataURL(data, {
        errorCorrectionLevel: "H",
        width: 360,
        margin: 1,
        color: {
            dark: "#000000",
            light: "#FFFFFF",
        },
    });
}
