import { NextRequest, NextResponse } from "next/server";
import { getUserPositionByEmail } from "@/logic/users";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email")?.trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ success: false, error: "Email is required" }, { status: 400 });
    }
    const result = await getUserPositionByEmail(email);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ success: false, error: "Failed to fetch position" }, { status: 500 });
  }
}
