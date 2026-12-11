import { NextRequest, NextResponse } from "next/server";
import { partnerApplicationSchema } from "@/lib/partners";
import { checkPartnerApplicationLimit, submitPartnerApplication } from "@/logic/partner-applications";

const MAX_CONTENT_LENGTH = 3 * 1024 * 1024;
const MAX_LOGO_SIZE = 2 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

function isValidLogo(logo: FormDataEntryValue | null): logo is File {
  return (
    logo instanceof File &&
    logo.size > 0 &&
    logo.size <= MAX_LOGO_SIZE &&
    ALLOWED_LOGO_TYPES.includes(logo.type)
  );
}

export async function POST(request: NextRequest) {
  try {
    if (Number(request.headers.get("content-length")) > MAX_CONTENT_LENGTH) {
      return NextResponse.json({ error: "Logo must be under 2 MB." }, { status: 413 });
    }
    const rate = await checkPartnerApplicationLimit();
    if (rate.blocked) {
      return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
    }
    const form = await request.formData();
    const parsed = partnerApplicationSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const logo = form.get("logo");
    if (!isValidLogo(logo)) {
      return NextResponse.json({ error: "Upload a PNG, JPG or WebP logo under 2 MB." }, { status: 400 });
    }
    const result = await submitPartnerApplication(parsed.data, logo, rate.ipAddress);
    return NextResponse.json(result.body, result.status ? { status: result.status } : undefined);
  } catch (error) {
    console.error("Partner application failed", error);
    return NextResponse.json({ error: "Unable to submit your application. Please try again." }, { status: 500 });
  }
}
