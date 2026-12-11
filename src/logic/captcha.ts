import { createCaptchaChallenge } from "@/lib/security";

export function generateCaptchaChallenge() {
  return createCaptchaChallenge();
}
