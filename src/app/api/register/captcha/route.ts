import { NextResponse } from "next/server";
import { generateCaptchaChallenge } from "@/logic/captcha";

export async function GET() {
  const challenge = generateCaptchaChallenge();
  return NextResponse.json({ success: true, data: challenge });
}
