// Enum types — mirrored from prisma/schema.prisma so this file works before prisma generate
export type Role = "SUPER_ADMIN" | "ADMIN" | "MANAGER" | "MEMBER";
export type MembershipType = "GENERAL" | "LIFETIME" | "HONORARY" | "STUDENT";
export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
export type DonationSource = "ONLINE" | "OFFLINE" | "MANUAL";
export type DonationPaymentMode = "UPI" | "BANK_TRANSFER" | "CASH" | "CHEQUE" | "CARD" | "OTHER";
export type CertificateType = "MEMBERSHIP" | "APPRECIATION" | "VOLUNTEER" | "DONATION" | "ACHIEVEMENT";
export type AnnouncementType = "INFO" | "URGENT" | "SUCCESS" | "WARNING";
export type BlogStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface UserData {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    role: Role;
    image?: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface MemberData {
    id: string;
    memberId: string;
    userId: string;
    fatherName?: string | null;
    dateOfBirth?: Date | null;
    gender?: string | null;
    address?: string | null;
    city?: string | null;
    state?: string | null;
    pincode?: string | null;
    aadharNumber?: string | null;
    occupation?: string | null;
    photo?: string | null;
    membershipType: MembershipType;
    joinDate: Date;
    expiryDate?: Date | null;
    isApproved: boolean;
    createdAt: Date;
    updatedAt: Date;
    user?: UserData;
}

export interface MemberWithUser extends MemberData {
    user: UserData;
}

export interface DonationData {
    id: string;
    amount: number;
    currency: string;
    source: DonationSource;
    paymentMode?: DonationPaymentMode | null;
    paymentReference?: string | null;
    receivedBy?: string | null;
    recordedByUserId?: string | null;
    donorName: string;
    donorEmail: string;
    donorPhone?: string | null;
    donorPAN?: string | null;
    memberId?: string | null;
    referrerMemberId?: string | null;
    referralCodeUsed?: string | null;
    razorpayOrderId?: string | null;
    razorpayPaymentId?: string | null;
    razorpaySignature?: string | null;
    receiptNumber: string;
    receiptIssuedAt?: Date | null;
    purpose?: string | null;
    message?: string | null;
    notes?: string | null;
    status: PaymentStatus;
    paidAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
    member?: MemberData | null;
}

export interface CertificateData {
    id: string;
    certificateNo: string;
    memberId: string;
    type: CertificateType;
    title: string;
    description?: string | null;
    issueDate: Date;
    qrCodeData: string;
    pdfUrl?: string | null;
    issuedBy: string;
    createdAt: Date;
    member?: MemberWithUser;
}

export interface IDCardData {
    id: string;
    memberId: string;
    cardNumber: string;
    issueDate: Date;
    expiryDate: Date;
    qrCodeData: string;
    pdfUrl?: string | null;
    isActive: boolean;
    createdAt: Date;
    member?: MemberWithUser;
}
