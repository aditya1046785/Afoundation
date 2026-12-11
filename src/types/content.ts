import type { BlogStatus, AnnouncementType, UserData } from "@/src/types/core";

export interface EventData {
    id: string;
    title: string;
    slug: string;
    description: string;
    date: Date;
    time: string;
    venue: string;
    image?: string | null;
    isPublished: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface ContactMessageData {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    subject: string;
    message: string;
    isRead: boolean;
    repliedAt?: Date | null;
    createdAt: Date;
}

export interface TeamMemberData {
    id: string;
    name: string;
    role: string;
    bio?: string | null;
    photo: string;
    category: string;
    instagramUrl?: string | null;
    facebookUrl?: string | null;
    twitterUrl?: string | null;
    linkedinUrl?: string | null;
    youtubeUrl?: string | null;
    displayOrder: number;
    isVisible: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface AnnouncementData {
    id: string;
    message: string;
    linkText?: string | null;
    linkUrl?: string | null;
    type: AnnouncementType;
    isActive: boolean;
    startDate: Date;
    endDate?: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface GalleryAlbumData {
    id: string;
    title: string;
    slug: string;
    description?: string | null;
    coverImage?: string | null;
    isFeatured: boolean;
    isVisible: boolean;
    displayOrder: number;
    createdAt: Date;
    updatedAt: Date;
    photos?: GalleryPhotoData[];
    _count?: { photos: number };
}

export interface GalleryPhotoData {
    id: string;
    albumId: string;
    imageUrl: string;
    caption?: string | null;
    displayOrder: number;
    createdAt: Date;
}

export interface BlogPostData {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    featuredImage?: string | null;
    category?: string | null;
    tags?: string | null;
    authorId: string;
    status: BlogStatus;
    publishedAt?: Date | null;
    views: number;
    createdAt: Date;
    updatedAt: Date;
    author?: UserData;
}

export interface DownloadDocumentData {
    id: string;
    title: string;
    description?: string | null;
    fileUrl: string;
    fileSize?: string | null;
    category: string;
    downloadCount: number;
    isVisible: boolean;
    displayOrder: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface SiteSettingsData {
    id: string;
    key: string;
    value: string;
    updatedAt: Date;
}

export interface LoadingQuoteData {
    id: string;
    quote: string;
    author: string;
    isActive: boolean;
    createdAt: Date;
}

export interface LoadingFactData {
    id: string;
    emoji: string;
    fact: string;
    isActive: boolean;
    createdAt: Date;
}

export interface NavLink {
    label: string;
    url: string;
}

export interface DashboardStats {
    totalMembers: number;
    totalDonations: number;
    pendingApprovals: number;
    totalCertificates: number;
}

export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}
