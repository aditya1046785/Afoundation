export interface ReceiptReferral {
  memberId: string;
  name: string | null;
  email: string | null;
}

export interface ReceiptItem {
  id: string;
  receiptNumber: string;
  amount: number;
  currency: string;
  donorName: string;
  donorEmail: string;
  donorPhone: string | null;
  donorPAN: string | null;
  wants80G: boolean | null;
  source: "ONLINE" | "OFFLINE" | "MANUAL";
  paymentMode: string | null;
  paymentReference: string | null;
  transactionId: string | null;
  status: string;
  purpose: string | null;
  paidAt: string | null;
  createdAt: string;
  isReferral: boolean;
  referralCodeUsed: string | null;
  referral: ReceiptReferral | null;
}

export interface ReceiptListResponse {
  receipts: ReceiptItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ManualReceiptForm {
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  donorPAN: string;
  wants80G: boolean | null;
  amount: string;
  source: "MANUAL" | "OFFLINE";
  paymentMode: "UPI" | "BANK_TRANSFER" | "CASH" | "CHEQUE" | "CARD" | "OTHER";
  paymentReference: string;
  purpose: string;
  notes: string;
  referralCode: string;
}

export const EMPTY_MANUAL_RECEIPT_FORM: ManualReceiptForm = {
  donorName: "",
  donorEmail: "",
  donorPhone: "",
  donorPAN: "",
  wants80G: null,
  amount: "",
  source: "MANUAL",
  paymentMode: "CASH",
  paymentReference: "",
  purpose: "",
  notes: "",
  referralCode: "",
};

export function validateManualReceiptForm(form: ManualReceiptForm): string | null {
  const amountNumber = Number(form.amount);
  const paymentReference = form.paymentReference.trim();
  if (!form.donorName.trim()) return "Donor name is required";
  if (!form.donorEmail.trim()) return "Donor email is required";
  if (!Number.isFinite(amountNumber) || amountNumber <= 0) return "Enter a valid amount";
  if (form.paymentMode !== "CASH" && !paymentReference) {
    return "Transaction ID / reference is required for non-cash payments";
  }
  if (form.wants80G === null) return "Choose whether the donor wants the 80G benefit";
  return null;
}

export function buildManualReceiptPayload(form: ManualReceiptForm) {
  const paymentReference = form.paymentReference.trim();
  return {
    donorName: form.donorName.trim(),
    donorEmail: form.donorEmail.trim(),
    donorPhone: form.donorPhone.trim() || undefined,
    donorPAN: form.wants80G ? form.donorPAN.trim().toUpperCase() : undefined,
    wants80G: form.wants80G,
    amount: Number(form.amount),
    source: form.source,
    paymentMode: form.paymentMode,
    paymentReference: paymentReference || undefined,
    purpose: form.purpose.trim() || undefined,
    notes: form.notes.trim() || undefined,
    referralCode: form.referralCode.trim() || undefined,
  };
}

export function validateDeleteAllReceipts(password: string, confirmText: string): string | null {
  if (!password.trim()) return "Admin password is required";
  if (confirmText.trim() !== "DELETE ALL") return "Type DELETE ALL to confirm";
  return null;
}

export interface ChatMessage {
  id: string;
  sessionId?: string;
  senderName: string;
  senderRole: string;
  content: string;
  createdAt: string;
  clientId?: string | null;
  status?: "pending" | "sent" | "failed";
}

export interface ChatSession {
  id: string;
  title: string;
  isLive: boolean;
  startedAt: string | null;
  messages: ChatMessage[];
}

export const CHAT_ROLE_COLORS: Record<string, string> = {
  SUPER_ADMIN: "text-rose-500",
  ADMIN: "text-amber-500",
  MANAGER: "text-violet-500",
  MEMBER: "text-blue-500",
};

export const CHAT_ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  MANAGER: "Manager",
  MEMBER: "Member",
};

export function generateChatClientId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `client-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function sortChatMessages(msgs: ChatMessage[]): ChatMessage[] {
  return [...msgs].sort((a, b) => {
    const tA = new Date(a.createdAt).getTime();
    const tB = new Date(b.createdAt).getTime();
    if (tA !== tB) return tA - tB;
    return a.id.localeCompare(b.id);
  });
}

export function buildChatPollUrl(cursor: { after: string; afterId: string } | null): string {
  if (!cursor?.after) return "/api/chat";
  const params = new URLSearchParams();
  params.set("after", cursor.after);
  if (cursor.afterId) params.set("afterId", cursor.afterId);
  return `/api/chat?${params.toString()}`;
}

export function mergeServerChatMessages(
  map: Map<string, ChatMessage>,
  incoming: ChatMessage[],
): { after: string; afterId: string } | null {
  if (!incoming || incoming.length === 0) return null;
  for (const sm of incoming) {
    if (sm.clientId && map.has(sm.clientId)) map.delete(sm.clientId);
    map.set(sm.id, { ...sm, status: "sent" });
  }
  const lastMsg = incoming[incoming.length - 1];
  return { after: lastMsg.createdAt, afterId: lastMsg.id };
}

export function retainOptimisticMessages(map: Map<string, ChatMessage>, sessionId: string) {
  return Array.from(map.values()).filter(
    (m) => (m.status === "pending" || m.status === "failed") && (!m.sessionId || m.sessionId === sessionId),
  );
}
