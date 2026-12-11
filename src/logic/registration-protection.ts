import { registerSchema } from "@/lib/validations";
import { checkRegistrationRateLimit, recordRegistrationAttempt, verifyCaptchaChallenge } from "@/lib/security";
import type { MemberOperationResult, RegistrationData, RegistrationValidation } from "@/types/member-creation";

export async function validateRegistration(body: unknown, ipAddress: string): Promise<RegistrationValidation> {
    const validation = registerSchema.safeParse(body);
    if (validation.success) return { data: validation.data };
    const email = (body as { email?: string } | null)?.email;
    await recordRegistrationAttempt({ ipAddress, email, outcome: "validation_failed" });
    return { response: { body: { success: false, error: validation.error.issues[0]?.message }, outcome: "invalid" } };
}

export async function checkRegistrationProtection(data: RegistrationData, ipAddress: string): Promise<MemberOperationResult | null> {
    const email = data.email.trim().toLowerCase();
    if (data.website) {
        await recordRegistrationAttempt({ ipAddress, email, outcome: "honeypot_blocked" });
        return { body: { success: false, error: "Unable to process registration." }, outcome: "invalid" };
    }
    if (!verifyCaptchaChallenge(data.captchaToken, data.captchaAnswer)) {
        await recordRegistrationAttempt({ ipAddress, email, outcome: "captcha_failed" });
        return { body: { success: false, error: "CAPTCHA verification failed. Please try again." }, outcome: "invalid" };
    }
    const rateLimit = await checkRegistrationRateLimit(ipAddress, email);
    if (!rateLimit.blocked) return null;
    await recordRegistrationAttempt({ ipAddress, email, outcome: "rate_limited" });
    return {
        body: { success: false, error: "Too many signup attempts. Please wait about 1 hour before trying again." },
        outcome: "rate_limited", retryAfterSeconds: rateLimit.retryAfterSeconds,
    };
}
