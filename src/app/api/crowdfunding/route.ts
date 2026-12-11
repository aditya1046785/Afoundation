import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  createCampaign,
  hasRequiredCampaignFields,
  isCrowdfundingAdmin,
  listCampaigns,
} from "@/logic/crowdfunding";

export async function GET() {
  const campaigns = await listCampaigns();
  return NextResponse.json({ success: true, data: campaigns });
}

export async function POST(request: NextRequest) {
  if (!isCrowdfundingAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  if (!hasRequiredCampaignFields(body)) {
    return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
  }
  try {
    const campaign = await createCampaign(body);
    return NextResponse.json({ success: true, data: campaign });
  } catch (e) {
    console.error("Create campaign error:", e);
    return NextResponse.json({ success: false, error: "Failed to create campaign." }, { status: 500 });
  }
}
