import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import type { ChatResult, SendChatMessageInput } from "@/types/chat";

function buildMessageCursorWhere(after?: string | null, afterId?: string | null): Prisma.ChatMessageWhereInput | undefined {
  if (!after) return undefined;
  const afterDate = new Date(after);
  if (isNaN(afterDate.getTime())) return undefined;
  if (afterId) {
    return {
      OR: [
        { createdAt: { gt: afterDate } },
        { createdAt: afterDate, id: { gt: afterId } },
      ],
    };
  }
  return { createdAt: { gt: afterDate } };
}

export async function getLiveChatSession(after?: string | null, afterId?: string | null) {
  const messagesWhere = buildMessageCursorWhere(after, afterId);
  return prisma.chatSession.findFirst({
    where: { isLive: true },
    include: {
      messages: {
        where: messagesWhere,
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        take: 100,
      },
    },
  });
}

export async function findMessageByClientId(sessionId: string, clientId?: string) {
  return prisma.chatMessage.findFirst({ where: { sessionId, clientId } });
}

async function persistChatMessage(input: SendChatMessageInput & { normalizedClientId?: string }): Promise<ChatResult> {
  try {
    const message = await prisma.chatMessage.create({
      data: {
        sessionId: input.sessionId,
        senderName: input.senderName || "Unknown",
        senderRole: input.senderRole || "MEMBER",
        content: input.content.trim(),
        clientId: input.normalizedClientId ?? null,
      },
    });
    return { body: { success: true, data: message } };
  } catch (error: unknown) {
    const prismaError = error as { code?: string } | null;
    if (prismaError?.code === "P2002" && input.clientId) {
      const existing = await findMessageByClientId(input.sessionId, input.normalizedClientId);
      if (existing) return { body: { success: true, data: existing } };
    }
    console.error("Error creating chat message:", error);
    return { status: 500, body: { success: false, error: "Failed to send message" } };
  }
}

export async function sendChatMessage(input: SendChatMessageInput): Promise<ChatResult> {
  const chatSession = await prisma.chatSession.findUnique({ where: { id: input.sessionId }, select: { isLive: true } });
  if (!chatSession?.isLive) {
    return { status: 400, body: { success: false, error: "Chat session is not live." } };
  }
  const normalizedClientId = typeof input.clientId === "string" ? input.clientId : undefined;
  if (normalizedClientId) {
    const existing = await findMessageByClientId(input.sessionId, normalizedClientId);
    if (existing) return { body: { success: true, data: existing } };
  }
  return persistChatMessage({ ...input, normalizedClientId });
}

export async function endLiveSessions() {
  await prisma.chatSession.updateMany({
    where: { isLive: true },
    data: { isLive: false, endedAt: new Date() },
  });
}

export async function manageLiveSession(action: unknown, title?: unknown): Promise<ChatResult> {
  if (action === "start") {
    // End any existing live sessions first
    await endLiveSessions();
    const chatSession = await prisma.chatSession.create({
      data: {
        title: (typeof title === "string" && title) ? title : "Live Chat",
        isLive: true,
        startedAt: new Date(),
      },
    });
    return { body: { success: true, data: chatSession } };
  }
  if (action === "stop") {
    await endLiveSessions();
    return { body: { success: true, message: "Session ended." } };
  }
  return { status: 400, body: { success: false, error: "Invalid action" } };
}

export async function listRecentChatSessions() {
  return prisma.chatSession.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
    include: { _count: { select: { messages: true } } },
  });
}
