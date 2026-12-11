import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { teamMemberSchema } from "@/lib/validations";
import { deleteTeamMember, isTeamAdmin, updateTeamMember } from "@/logic/team";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isTeamAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const body = await request.json();
  const validation = teamMemberSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
  }
  const member = await updateTeamMember(id, validation.data);
  return NextResponse.json({ success: true, data: member });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isTeamAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  await deleteTeamMember(id);
  return NextResponse.json({ success: true, message: "Team member deleted" });
}
