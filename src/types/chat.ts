export type ChatResult = { status?: number; body: Record<string, unknown> };

export type SendChatMessageInput = {
  sessionId: string;
  content: string;
  clientId?: unknown;
  senderName?: string | null;
  senderRole?: string | null;
};
