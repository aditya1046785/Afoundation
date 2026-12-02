import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { updateSiteSetting } from "@/lib/site-settings";
import { PARTNERS_SETTING_KEY, partnersSchema } from "@/lib/partners";

export async function PUT(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  const result = partnersSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ success: false, error: result.error.issues[0]?.message || "Invalid partners." }, { status: 400 });
  }
  try {
    await updateSiteSetting(PARTNERS_SETTING_KEY, JSON.stringify(result.data));
    revalidatePath("/");
    revalidatePath("/admin/partners");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Save partners error:", error);
    return NextResponse.json({ success: false, error: "Unable to save partners. Please try again." }, { status: 500 });
  }
}
