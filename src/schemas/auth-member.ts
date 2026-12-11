import { z } from "zod";

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
    .object({
        name: z.string().min(2, "Name must be at least 2 characters"),
        email: z.string().trim().toLowerCase().email("Invalid email address"),
        phone: z
            .string()
            .transform((val) => (val === "" ? undefined : val))
            .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian phone number").optional()),
        position: z.enum(["Volunteer", "Manager", "General Member", "Team Member"]),
        password: z.string().min(8, "Password must be at least 8 characters"),
        confirmPassword: z.string(),
        agreeToTerms: z.boolean().refine((val) => val === true, "You must agree to the terms"),
        referralCode: z.string().trim().optional(),
        captchaAnswer: z.string().trim().min(1, "Please solve the CAPTCHA"),
        captchaToken: z.string().trim().min(1, "CAPTCHA expired. Please refresh and try again."),
        website: z.string().max(0, "Invalid submission").optional().default(""),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords don't match",
        path: ["confirmPassword"],
    });

export const memberSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    phone: z
        .string()
        .min(10, "Phone must be 10 digits")
        .regex(/^[6-9]\d{9}$/, "Enter a valid Indian phone number"),
    password: z.string().min(8, "Password must be at least 8 characters").optional(),
    fatherName: z.string().optional(),
    dateOfBirth: z.string().optional(),
    gender: z.enum(["Male", "Female", "Other"]).optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    pincode: z.string().optional(),
    aadharNumber: z.string().optional(),
    occupation: z.string().optional(),
    position: z.string().min(2, "Position is required").optional(),
    membershipType: z.enum(["GENERAL", "LIFETIME", "HONORARY", "STUDENT"]).default("GENERAL"),
    photo: z.string().optional(),
});

export const memberProfileSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    phone: z
        .string()
        .min(10, "Phone must be 10 digits")
        .regex(/^[6-9]\d{9}$/, "Enter a valid Indian phone number"),
    fatherName: z.string().optional(),
    dateOfBirth: z.string().optional(),
    gender: z.enum(["Male", "Female", "Other"]).optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    pincode: z.string().optional(),
    occupation: z.string().optional(),
});

export const changePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, "Current password is required"),
        newPassword: z.string().min(8, "Password must be at least 8 characters"),
        confirmPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords don't match",
        path: ["confirmPassword"],
    });

export const changeRoleSchema = z.object({
    role: z.enum(["MEMBER", "MANAGER", "ADMIN", "SUPER_ADMIN"]),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type MemberInput = z.infer<typeof memberSchema>;
export type MemberProfileInput = z.infer<typeof memberProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ChangeRoleInput = z.infer<typeof changeRoleSchema>;
