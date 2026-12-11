import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isSettingsAdmin, readFreshSiteSettings, saveSiteSettings } from "@/logic/settings";

// GET — Get all site settings (or specific keys)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const data = await readFreshSiteSettings({
    keys: searchParams.get("keys"),
    prefix: searchParams.get("prefix"),
  });
  return NextResponse.json({ success: true, data });
}

// PUT — Bulk update site settings (admin only)
export async function PUT(request: NextRequest) {
  if (!isSettingsAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  if (typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ success: false, error: "Invalid body" }, { status: 400 });
  }
  await saveSiteSettings(body);
  return NextResponse.json({ success: true, message: "Settings updated successfully" });
}

// POST — Also accepts POST for settings updates (used by CMS editors)
export async function POST(request: NextRequest) {
  return PUT(request);
}
