import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { changeUserPassword } from "@/logic/users";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const { currentPassword, newPassword } = body;
  if (!currentPassword || !newPassword) {
    return NextResponse.json({ success: false, error: "All fields are required" }, { status: 400 });
  }
  if (newPassword.length < 8) {
    return NextResponse.json({ success: false, error: "New password must be at least 8 characters" }, { status: 400 });
  }
  const result = await changeUserPassword(session.user.id, currentPassword, newPassword);
  return NextResponse.json(result.body, result.status ? { status: result.status } : undefined);
}
