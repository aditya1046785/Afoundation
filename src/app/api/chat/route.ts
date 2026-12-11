import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { requireChatParticipantAccess } from "@/logic/chat-access";
import { getLiveChatSession, sendChatMessage } from "@/logic/chat";

// GET — get current live session + messages
export async function GET(request: NextRequest) {
  const access = await requireChatParticipantAccess(await auth());
  if (access.error) {
    return NextResponse.json(access.error.body, { status: access.error.status });
  }
  const { searchParams } = new URL(request.url);
  const liveSession = await getLiveChatSession(searchParams.get("after"), searchParams.get("afterId"));
  return NextResponse.json({ success: true, data: liveSession });
}

// POST — send a message
export async function POST(request: NextRequest) {
  const access = await requireChatParticipantAccess(await auth());
  if (access.error) {
    return NextResponse.json(access.error.body, { status: access.error.status });
  }
  const body = await request.json();
  const { content, sessionId, clientId } = body;
  if (!content?.trim() || !sessionId) {
    return NextResponse.json({ success: false, error: "Missing content or sessionId" }, { status: 400 });
  }
  const result = await sendChatMessage({
    sessionId,
    content,
    clientId,
    senderName: access.user.name,
    senderRole: access.user.role,
  });
  return NextResponse.json(result.body, result.status ? { status: result.status } : undefined);
}
