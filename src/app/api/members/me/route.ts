import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { profileImageSchema } from "@/types/member-profile";
import { getOwnMemberProfile, findOwnProfileId } from "@/logic/member-profile-queries";
import { updateOwnProfileImage } from "@/logic/member-profile-updates";

export async function GET() {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    const member = await getOwnMemberProfile(session.user.id);
    if (!member) return NextResponse.json({ success: false, error: "Member profile not found" }, { status: 404 });
    return NextResponse.json({ success: true, data: member });
}

export async function PUT(request: NextRequest) {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    const member = await findOwnProfileId(session.user.id);
    if (!member) return NextResponse.json({ success: false, error: "Member profile not found" }, { status: 404 });
    try {
        const body = await request.json();
        const validation = profileImageSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json({ success: false, error: validation.error.issues[0]?.message || "Invalid data" }, { status: 400 });
        }
        return NextResponse.json(await updateOwnProfileImage(session.user.id, validation.data.image));
    } catch (error) {
        console.error("Error updating member image:", error);
        return NextResponse.json({ success: false, error: "Failed to update profile photo" }, { status: 500 });
    }
}
