import type { ExportDatasetId, ExportDatasetMeta } from "@/types/admin-export";

export const EXPORT_DATASET_REGISTRY: Record<ExportDatasetId, ExportDatasetMeta> = {
  donations: {
    id: "donations",
    defaultTitle: "Donations Ledger",
    subtitle: "Complete record of online and offline donations",
    supportsDateRange: true,
    columns: [
      { key: "receiptNumber", label: "Receipt #", type: "text", defaultSelected: true, pdfWeight: 1.2 },
      { key: "donorName", label: "Donor Name", type: "text", defaultSelected: true, pdfWeight: 1.5 },
      { key: "donorEmail", label: "Email", type: "text", defaultSelected: true, pdfWeight: 1.7 },
      { key: "donorPhone", label: "Phone", type: "text", defaultSelected: false, pdfWeight: 1.1 },
      { key: "amount", label: "Amount (INR)", type: "currency", defaultSelected: true, pdfWeight: 1.0 },
      { key: "purpose", label: "Purpose", type: "text", defaultSelected: true, pdfWeight: 1.2 },
      { key: "wants80G", label: "80G Preference", type: "text", defaultSelected: true, pdfWeight: 1.0 },
      { key: "donorPAN", label: "PAN", type: "text", defaultSelected: false, pdfWeight: 1.0 },
      { key: "status", label: "Status", type: "text", defaultSelected: true, pdfWeight: 0.9 },
      { key: "source", label: "Source", type: "text", defaultSelected: false, pdfWeight: 0.8 },
      { key: "createdAt", label: "Date", type: "date", defaultSelected: true, pdfWeight: 1.0 },
    ],
  },
  receipts: {
    id: "receipts",
    defaultTitle: "Payment History & Receipts",
    subtitle: "All donation receipts, payment modes and references",
    supportsDateRange: true,
    columns: [
      { key: "receiptNumber", label: "Receipt #", type: "text", defaultSelected: true, pdfWeight: 1.2 },
      { key: "donorName", label: "Donor Name", type: "text", defaultSelected: true, pdfWeight: 1.4 },
      { key: "donorEmail", label: "Email", type: "text", defaultSelected: true, pdfWeight: 1.6 },
      { key: "donorPhone", label: "Phone", type: "text", defaultSelected: false, pdfWeight: 1.1 },
      { key: "amount", label: "Amount (INR)", type: "currency", defaultSelected: true, pdfWeight: 1.0 },
      { key: "source", label: "Source", type: "text", defaultSelected: true, pdfWeight: 0.8 },
      { key: "paymentMode", label: "Mode", type: "text", defaultSelected: true, pdfWeight: 0.9 },
      { key: "paymentReference", label: "Reference ID", type: "text", defaultSelected: true, pdfWeight: 1.3 },
      { key: "status", label: "Status", type: "text", defaultSelected: true, pdfWeight: 0.9 },
      { key: "referralCode", label: "Referral Code", type: "text", defaultSelected: false, pdfWeight: 1.0 },
      { key: "paidAt", label: "Paid Date", type: "date", defaultSelected: true, pdfWeight: 1.0 },
    ],
  },
  members: {
    id: "members",
    defaultTitle: "Members Directory",
    subtitle: "Registered foundation members and approval status",
    supportsDateRange: true,
    columns: [
      { key: "memberId", label: "Member ID", type: "text", defaultSelected: true, pdfWeight: 1.1 },
      { key: "name", label: "Full Name", type: "text", defaultSelected: true, pdfWeight: 1.4 },
      { key: "email", label: "Email", type: "text", defaultSelected: true, pdfWeight: 1.6 },
      { key: "phone", label: "Phone", type: "text", defaultSelected: true, pdfWeight: 1.1 },
      { key: "membershipType", label: "Type", type: "text", defaultSelected: true, pdfWeight: 1.0 },
      { key: "position", label: "Position", type: "text", defaultSelected: false, pdfWeight: 1.1 },
      { key: "city", label: "City", type: "text", defaultSelected: false, pdfWeight: 1.0 },
      { key: "state", label: "State", type: "text", defaultSelected: false, pdfWeight: 1.0 },
      { key: "approvalStatus", label: "Approval", type: "text", defaultSelected: true, pdfWeight: 0.9 },
      { key: "isActive", label: "Active", type: "boolean", defaultSelected: false, pdfWeight: 0.7 },
      { key: "createdAt", label: "Joined Date", type: "date", defaultSelected: true, pdfWeight: 1.0 },
    ],
  },
  pending_members: {
    id: "pending_members",
    defaultTitle: "Pending Member Approvals",
    subtitle: "Active member registrations awaiting review",
    supportsDateRange: true,
    columns: [
      { key: "memberId", label: "Member ID", type: "text", defaultSelected: true, pdfWeight: 1.1 },
      { key: "name", label: "Full Name", type: "text", defaultSelected: true, pdfWeight: 1.4 },
      { key: "email", label: "Email", type: "text", defaultSelected: true, pdfWeight: 1.7 },
      { key: "phone", label: "Phone", type: "text", defaultSelected: true, pdfWeight: 1.1 },
      { key: "membershipType", label: "Type", type: "text", defaultSelected: true, pdfWeight: 1.0 },
      { key: "city", label: "City", type: "text", defaultSelected: true, pdfWeight: 1.0 },
      { key: "createdAt", label: "Applied Date", type: "date", defaultSelected: true, pdfWeight: 1.0 },
    ],
  },
  certificates: {
    id: "certificates",
    defaultTitle: "Issued Certificates",
    subtitle: "All certificates issued to members",
    supportsDateRange: true,
    columns: [
      { key: "certificateNo", label: "Certificate #", type: "text", defaultSelected: true, pdfWeight: 1.3 },
      { key: "memberName", label: "Member Name", type: "text", defaultSelected: true, pdfWeight: 1.4 },
      { key: "memberId", label: "Member ID", type: "text", defaultSelected: true, pdfWeight: 1.0 },
      { key: "title", label: "Title", type: "text", defaultSelected: true, pdfWeight: 1.6 },
      { key: "type", label: "Category", type: "text", defaultSelected: true, pdfWeight: 1.1 },
      { key: "issueDate", label: "Issued Date", type: "date", defaultSelected: true, pdfWeight: 1.0 },
    ],
  },
  id_cards: {
    id: "id_cards",
    defaultTitle: "Member ID Cards",
    subtitle: "All issued member identification cards",
    supportsDateRange: true,
    columns: [
      { key: "cardNumber", label: "Card #", type: "text", defaultSelected: true, pdfWeight: 1.2 },
      { key: "memberName", label: "Member Name", type: "text", defaultSelected: true, pdfWeight: 1.4 },
      { key: "memberEmail", label: "Email", type: "text", defaultSelected: true, pdfWeight: 1.6 },
      { key: "memberId", label: "Member ID", type: "text", defaultSelected: false, pdfWeight: 1.0 },
      { key: "expiryDate", label: "Valid Until", type: "date", defaultSelected: true, pdfWeight: 1.0 },
      { key: "status", label: "Status", type: "text", defaultSelected: true, pdfWeight: 0.9 },
      { key: "createdAt", label: "Issued Date", type: "date", defaultSelected: true, pdfWeight: 1.0 },
    ],
  },
  referrals_leaderboard: {
    id: "referrals_leaderboard",
    defaultTitle: "Referral Leaderboard",
    subtitle: "Top referring members by total referred donations",
    supportsDateRange: false,
    columns: [
      { key: "rank", label: "Rank", type: "number", defaultSelected: true, pdfWeight: 0.6 },
      { key: "referrerName", label: "Member Name", type: "text", defaultSelected: true, pdfWeight: 1.5 },
      { key: "referrerCode", label: "Referral Code", type: "text", defaultSelected: true, pdfWeight: 1.2 },
      { key: "referrerEmail", label: "Email", type: "text", defaultSelected: true, pdfWeight: 1.6 },
      { key: "paymentCount", label: "Payments", type: "number", defaultSelected: true, pdfWeight: 0.8 },
      { key: "totalAmount", label: "Total Raised (INR)", type: "currency", defaultSelected: true, pdfWeight: 1.2 },
    ],
  },
  referrals_payments: {
    id: "referrals_payments",
    defaultTitle: "Referred Donations Ledger",
    subtitle: "Completed donations attributed to member referrals",
    supportsDateRange: true,
    columns: [
      { key: "receiptNumber", label: "Receipt #", type: "text", defaultSelected: true, pdfWeight: 1.2 },
      { key: "donorName", label: "Donor Name", type: "text", defaultSelected: true, pdfWeight: 1.4 },
      { key: "donorEmail", label: "Donor Email", type: "text", defaultSelected: false, pdfWeight: 1.5 },
      { key: "referrerName", label: "Referred By", type: "text", defaultSelected: true, pdfWeight: 1.4 },
      { key: "referrerCode", label: "Referral Code", type: "text", defaultSelected: true, pdfWeight: 1.1 },
      { key: "amount", label: "Amount (INR)", type: "currency", defaultSelected: true, pdfWeight: 1.0 },
      { key: "paidAt", label: "Paid Date", type: "date", defaultSelected: true, pdfWeight: 1.0 },
    ],
  },
  referrals_members: {
    id: "referrals_members",
    defaultTitle: "Referred Member Registrations",
    subtitle: "Members who joined through another member's referral",
    supportsDateRange: true,
    columns: [
      { key: "memberId", label: "Member ID", type: "text", defaultSelected: true, pdfWeight: 1.1 },
      { key: "memberName", label: "Member Name", type: "text", defaultSelected: true, pdfWeight: 1.4 },
      { key: "memberEmail", label: "Email", type: "text", defaultSelected: true, pdfWeight: 1.6 },
      { key: "referrerName", label: "Referred By", type: "text", defaultSelected: true, pdfWeight: 1.4 },
      { key: "referrerCode", label: "Referral Code", type: "text", defaultSelected: true, pdfWeight: 1.1 },
      { key: "status", label: "Status", type: "text", defaultSelected: true, pdfWeight: 0.9 },
      { key: "createdAt", label: "Joined Date", type: "date", defaultSelected: true, pdfWeight: 1.0 },
    ],
  },
  messages: {
    id: "messages",
    defaultTitle: "Contact Messages",
    subtitle: "Website contact form inquiries",
    supportsDateRange: true,
    columns: [
      { key: "name", label: "Sender Name", type: "text", defaultSelected: true, pdfWeight: 1.3 },
      { key: "email", label: "Email", type: "text", defaultSelected: true, pdfWeight: 1.5 },
      { key: "phone", label: "Phone", type: "text", defaultSelected: true, pdfWeight: 1.1 },
      { key: "subject", label: "Subject", type: "text", defaultSelected: true, pdfWeight: 1.5 },
      { key: "message", label: "Message", type: "text", defaultSelected: true, pdfWeight: 2.2 },
      { key: "status", label: "Status", type: "text", defaultSelected: true, pdfWeight: 0.8 },
      { key: "createdAt", label: "Received Date", type: "date", defaultSelected: true, pdfWeight: 1.0 },
    ],
  },
  partner_applications: {
    id: "partner_applications",
    defaultTitle: "Company & Partner Applications",
    subtitle: "Corporate partnership requests and paid listings",
    adminOnly: true,
    supportsDateRange: true,
    columns: [
      { key: "name", label: "Company Name", type: "text", defaultSelected: true, pdfWeight: 1.4 },
      { key: "email", label: "Email", type: "text", defaultSelected: true, pdfWeight: 1.5 },
      { key: "phone", label: "Phone", type: "text", defaultSelected: true, pdfWeight: 1.1 },
      { key: "href", label: "Website", type: "text", defaultSelected: false, pdfWeight: 1.4 },
      { key: "mode", label: "Mode", type: "text", defaultSelected: true, pdfWeight: 0.9 },
      { key: "status", label: "Status", type: "text", defaultSelected: true, pdfWeight: 1.1 },
      { key: "paymentId", label: "Payment ID", type: "text", defaultSelected: true, pdfWeight: 1.2 },
      { key: "createdAt", label: "Applied Date", type: "date", defaultSelected: true, pdfWeight: 1.0 },
    ],
  },
  event_participants: {
    id: "event_participants",
    defaultTitle: "Event Participants",
    subtitle: "Paid and form registrations for event",
    supportsDateRange: false,
    columns: [
      { key: "registrationType", label: "Type", type: "text", defaultSelected: true, pdfWeight: 0.9 },
      { key: "name", label: "Participant Name", type: "text", defaultSelected: true, pdfWeight: 1.5 },
      { key: "email", label: "Email", type: "text", defaultSelected: true, pdfWeight: 1.6 },
      { key: "phone", label: "Phone", type: "text", defaultSelected: true, pdfWeight: 1.1 },
      { key: "amount", label: "Donation (INR)", type: "currency", defaultSelected: true, pdfWeight: 1.0 },
      { key: "createdAt", label: "Registered Date", type: "date", defaultSelected: true, pdfWeight: 1.1 },
    ],
  },
};

export function getExportDatasetMeta(dataset: string): ExportDatasetMeta | null {
  if (Object.prototype.hasOwnProperty.call(EXPORT_DATASET_REGISTRY, dataset)) {
    return EXPORT_DATASET_REGISTRY[dataset as ExportDatasetId];
  }
  return null;
}

export function isExportAllowedForRole(meta: ExportDatasetMeta, role: string): boolean {
  if (meta.adminOnly) {
    return ["SUPER_ADMIN", "ADMIN"].includes(role);
  }
  return ["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(role);
}
