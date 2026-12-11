import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY || "");
const FROM = process.env.EMAIL_FROM || "Nirashray Foundation <onboarding@resend.dev>";

export async function sendTestEmail(input: { to: string; subject: string; name: string }) {
  return resend.emails.send({
    from: FROM,
    to: input.to,
    subject: input.subject,
    text: `Hello ${input.name},\n\nThis is a test email from Nirashray Foundation.\n\nIf you received this, Resend is working correctly.`,
    html: `<p>Hello ${input.name},</p><p>This is a test email from Nirashray Foundation.</p><p>If you received this, Resend is working correctly.</p>`,
  });
}
