import crypto from "node:crypto";

export function verifyAutopaySignature(paymentId: string, subscriptionId: string, signature: string, secret: string) {
    if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
    const expectedSignature = crypto.createHmac("sha256", secret).update(`${paymentId}|${subscriptionId}`).digest("hex");
    const expected = Buffer.from(expectedSignature, "hex");
    const received = Buffer.from(signature, "hex");
    return received.length === expected.length && crypto.timingSafeEqual(received, expected);
}

export function verifyAutopayWebhookSignature(rawBody: string, signature: string, secret: string) {
    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(rawBody);
    const generatedSignature = hmac.digest("hex");
    try {
        return crypto.timingSafeEqual(Buffer.from(generatedSignature), Buffer.from(signature));
    } catch {
        return false;
    }
}
