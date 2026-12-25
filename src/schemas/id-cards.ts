import { z } from "zod";

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export const CUSTOM_CARD_TYPES = ["SEVAK", "OFFICIAL", "MEMBER_CARD", "VOLUNTEER", "STAFF"] as const;
export type CustomCardType = (typeof CUSTOM_CARD_TYPES)[number];

const DATA_IMAGE_RE = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const PHONE_RE = /^[+\d][\d\s-]{8,18}$/;
const MAX_PHOTO_BYTES = 500 * 1024;

export function isAllowedPhotoUrl(value: string): boolean {
    if (!value) return true;
    if (DATA_IMAGE_RE.test(value)) {
        const base64Part = value.split(",")[1] || "";
        const estimatedBytes = Math.floor((base64Part.length * 3) / 4);
        return estimatedBytes > 0 && estimatedBytes <= MAX_PHOTO_BYTES;
    }
    try {
        const url = new URL(value);
        return url.protocol === "https:" && url.hostname === "res.cloudinary.com";
    } catch {
        return false;
    }
}

export function normalizeEmail(value: string): string {
    return value.trim().toLowerCase().replace(/[\r\n]/g, "");
}

const optionalEmailSchema = z
    .string()
    .trim()
    .max(254)
    .transform((v) => v.toLowerCase())
    .refine((v) => !v || z.string().email().safeParse(v).success, "Valid email required");

const optionalPhotoSchema = z
    .string()
    .trim()
    .refine(isAllowedPhotoUrl, "Invalid or oversized photo (max 500 KB)");

export const customIDCardSchema = z
    .object({
        cardType: z.enum(CUSTOM_CARD_TYPES),
        memberId: z.string().trim().max(100).optional().default(""),
        fullName: z.string().trim().min(2, "Name required").max(60, "Name too long"),
        phone: z.string().trim().regex(PHONE_RE, "Valid mobile required").max(20),
        email: optionalEmailSchema.optional().default(""),
        bloodGroup: z.enum(BLOOD_GROUPS).or(z.literal("")).optional().default(""),
        designation: z.string().trim().max(50, "Designation too long").optional().default(""),
        expiryDate: z.string().trim().optional().default(""),
        photoUrl: optionalPhotoSchema.optional().default(""),
    })
    .superRefine((data, ctx) => {
        if (data.cardType === "OFFICIAL" && !data.designation.trim()) {
            ctx.addIssue({ code: "custom", path: ["designation"], message: "Designation required" });
        }
        if (data.cardType === "STAFF" && !data.designation.trim()) {
            ctx.addIssue({ code: "custom", path: ["designation"], message: "Department required" });
        }
        if (data.cardType === "OFFICIAL" && !data.memberId.trim() && !data.email.trim()) {
            ctx.addIssue({ code: "custom", path: ["memberId"], message: "Select a registered member" });
        }
        if (data.expiryDate && Number.isNaN(Date.parse(data.expiryDate))) {
            ctx.addIssue({ code: "custom", path: ["expiryDate"], message: "Invalid valid-until date" });
        }
    });

export const sendIDCardEmailSchema = z.object({
    to: z.string().trim().toLowerCase().email("Valid email required").max(254),
});

export type RegisteredMemberOption = {
    id: string;
    memberId: string;
    name: string;
    email: string;
    phone: string;
    position: string;
    photoUrl: string;
};

export type CustomIDCardInput = z.infer<typeof customIDCardSchema>;
export type CustomIDCardRecord = {
    id: string;
    cardType: "MEMBER" | CustomCardType;
    cardNumber: string;
    holderName: string;
    holderEmail: string;
    holderPhone: string;
    bloodGroup: string;
    designation: string;
    photoUrl: string;
    expiryDate: string;
    qrCodeData: string;
    isActive: boolean;
    memberId: string | null;
};
