import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { teamMemberSchema } from "@/lib/validations";
import { createTeamMember, isTeamAdmin, listTeamMembers } from "@/logic/team";

// GET — List team members (public)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const teamMembers = await listTeamMembers({
    adminMode: searchParams.get("admin") === "true",
    category: searchParams.get("category") || "",
  });
  return NextResponse.json({ success: true, data: teamMembers });
}

// POST — Create team member (admin only)
export async function POST(request: NextRequest) {
  if (!isTeamAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  try {
    const body = await request.json();
    const validation = teamMemberSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
    }
    const member = await createTeamMember(validation.data);
    return NextResponse.json({ success: true, data: member }, { status: 201 });
  } catch (error) {
    console.error("Create team member error:", error);
    return NextResponse.json({ success: false, error: "Failed to create team member." }, { status: 500 });
  }
}
