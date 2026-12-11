import { z } from "zod";

export const contactSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    phone: z.string().optional(),
    subject: z.string().min(3, "Subject must be at least 3 characters"),
    message: z.string().min(10, "Message must be at least 10 characters"),
});

export const eventSchema = z.object({
    title: z.string().trim().min(3).max(200),
    slug: z.string().trim().min(3).max(220).regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens for the URL"),
    description: z.string().trim().min(10).max(20000),
    date: z.iso.date("A valid start date is required"),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Start time is required"),
    endDate: z.iso.date("A valid end date is required"),
    endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "End time is required"),
    minimumDonation: z.number().min(1).max(10000000).refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 0.000001, "Use at most two decimal places"),
    venue: z.string().trim().max(300).default(""),
    image: z.string().url("A cover image is required").refine((v) => /^https?:\/\//.test(v), "Use an HTTP or HTTPS image URL"),
    isPublished: z.boolean().default(false),
}).refine((v) => {
    const start = new Date(`${v.date}T${v.time}:00+05:30`).getTime();
    const end = new Date(`${v.endDate}T${v.endTime}:00+05:30`).getTime();
    return Number.isFinite(start) && Number.isFinite(end) && end > start;
}, { message: "End must be after the start", path: ["endDate"] });

export const eventRegistrationSchema = z.object({
    name: z.string().trim().min(2, "Enter your name").max(120),
    email: z.union([z.literal(""), z.string().trim().email("Enter a valid email").max(254)]).optional(),
    phone: z.union([z.literal(""), z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number")]).optional(),
}).refine((v) => !!(v.email || v.phone), { message: "Enter either your mobile number or email", path: ["email"] });

export const certificateSchema = z.object({
    memberId: z.string().min(1, "Member is required"),
    type: z.enum(["MEMBERSHIP", "APPRECIATION", "VOLUNTEER", "DONATION", "ACHIEVEMENT"]),
    title: z.string().min(3, "Title must be at least 3 characters"),
    description: z.string().optional(),
    issuedBy: z.string().min(2, "Issued by is required"),
});

export const generateCertificateSchema = z.object({
    memberId: z.string().optional(),
    recipientName: z.string().trim().min(2, "Recipient name must be at least 2 characters").optional(),
}).refine((data) => Boolean(data.memberId || data.recipientName), {
    message: "Select a member or enter a recipient name",
    path: ["memberId"],
});

export const teamMemberSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    role: z.string().min(2, "Role/Designation is required"),
    bio: z.string().optional(),
    photo: z.string().min(1, "Photo is required"),
    category: z.string().min(1, "Category is required"),
    instagramUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
    facebookUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
    twitterUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
    linkedinUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
    youtubeUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
    displayOrder: z.number().default(0),
    isVisible: z.boolean().default(true),
});

export const blogPostSchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters"),
    slug: z.string().min(3, "Slug must be at least 3 characters"),
    excerpt: z.string().min(10, "Excerpt must be at least 10 characters"),
    content: z.string().min(50, "Content must be at least 50 characters"),
    featuredImage: z.string().optional(),
    category: z.string().optional(),
    tags: z.string().optional(),
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
});

export const announcementSchema = z.object({
    message: z.string().min(5, "Message must be at least 5 characters"),
    linkText: z.string().optional(),
    linkUrl: z.string().optional(),
    type: z.enum(["INFO", "URGENT", "SUCCESS", "WARNING"]).default("INFO"),
    isActive: z.boolean().default(true),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().optional(),
});

export const downloadDocumentSchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters"),
    description: z.string().optional(),
    fileUrl: z.string().min(1, "File is required"),
    fileSize: z.string().optional(),
    category: z.string().min(1, "Category is required"),
    displayOrder: z.number().default(0),
    isVisible: z.boolean().default(true),
});

export const albumSchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters"),
    slug: z.string().min(3, "Slug must be at least 3 characters"),
    description: z.string().optional(),
    coverImage: z.string().optional(),
    isFeatured: z.boolean().default(false),
    isVisible: z.boolean().default(true),
});

export const loadingQuoteSchema = z.object({
    quote: z.string().min(10, "Quote must be at least 10 characters"),
    author: z.string().min(2, "Author name is required"),
    isActive: z.boolean().default(true),
});

export const loadingFactSchema = z.object({
    emoji: z.string().min(1, "Emoji is required"),
    fact: z.string().min(5, "Fact must be at least 5 characters"),
    isActive: z.boolean().default(true),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type EventInput = z.infer<typeof eventSchema>;
export type CertificateInput = z.infer<typeof certificateSchema>;
export type GenerateCertificateInput = z.infer<typeof generateCertificateSchema>;
export type TeamMemberInput = z.infer<typeof teamMemberSchema>;
export type BlogPostInput = z.infer<typeof blogPostSchema>;
export type AnnouncementInput = z.infer<typeof announcementSchema>;
export type DownloadDocumentInput = z.infer<typeof downloadDocumentSchema>;
export type AlbumInput = z.infer<typeof albumSchema>;
export type LoadingQuoteInput = z.infer<typeof loadingQuoteSchema>;
export type LoadingFactInput = z.infer<typeof loadingFactSchema>;
