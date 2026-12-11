import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isChatStaff } from "@/logic/chat-access";
import { listRecentChatSessions, manageLiveSession } from "@/logic/chat";

// POST — admin controls: start or stop a chat session
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!isChatStaff(session)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { action, title } = await request.json();
  const result = await manageLiveSession(action, title);
  return NextResponse.json(result.body, result.status ? { status: result.status } : undefined);
}

// GET — list all past sessions (admin only)
export async function GET() {
  const session = await auth();
  if (!isChatStaff(session)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const sessions = await listRecentChatSessions();
  return NextResponse.json({ success: true, data: sessions });
}
