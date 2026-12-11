import { getApprovedMember } from "@/lib/services/member-access";
import type { ChatResult } from "@/types/chat";

type SessionUser = { id: string; name?: string | null; role: string };
type SessionLike = { user?: SessionUser | null } | null;

const CHAT_STAFF_ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER"];

export function isChatStaff(session: SessionLike): boolean {
  return Boolean(session?.user && CHAT_STAFF_ROLES.includes(session.user.role));
}

export async function requireChatParticipantAccess(
  session: SessionLike,
): Promise<{ user: SessionUser; error?: undefined } | { user?: undefined; error: ChatResult }> {
  if (!session?.user) {
    return { error: { status: 401, body: { success: false, error: "Unauthorized" } } };
  }
  if (session.user.role === "MEMBER") {
    const member = await getApprovedMember(session.user.id);
    if (!member) {
      return { error: { status: 403, body: { success: false, error: "Member account is pending approval." } } };
    }
  }
  return { user: session.user };
}
