import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { deleteCampaign, isCrowdfundingAdmin, updateCampaign } from "@/logic/crowdfunding";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isCrowdfundingAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  try {
    await deleteCampaign(id);
    return NextResponse.json({ success: true, message: "Campaign deleted." });
  } catch (e) {
    console.error("Delete campaign error:", e);
    return NextResponse.json({ success: false, error: "Failed to delete campaign." }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isCrowdfundingAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  try {
    const body = await request.json();
    const campaign = await updateCampaign(id, body);
    return NextResponse.json({ success: true, data: campaign });
  } catch (e) {
    console.error("Update campaign error:", e);
    return NextResponse.json({ success: false, error: "Failed to update campaign." }, { status: 500 });
  }
}
