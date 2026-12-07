"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePaymentFlow } from "@/hooks/usePaymentFlow";
import styles from "./PartnersSection.module.css";

async function submitApplication(form: FormData) {
  const response = await fetch("/api/partners/apply", { method: "POST", body: form });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Unable to submit application.");
  return result;
}

export function PartnerApplicationForm({ initiallyOpen = false }: { initiallyOpen?: boolean }) {
  const [open, setOpen] = useState(initiallyOpen);
  const [mode, setMode] = useState("PAID");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const lock = useRef(false);
  const router = useRouter();
  const payment = usePaymentFlow<FormData>({
    createOrder: async (form) => {
      const result = await submitApplication(form);
      return { orderId: result.orderId, razorpayOptions: {
        key: result.key, order_id: result.orderId, amount: result.amount, currency: "INR",
        name: "Nirashray Foundation", description: "Company partnership — ₹1,100",
        prefill: { name: String(form.get("name")), email: String(form.get("email")), contact: String(form.get("phone") || "") },
        theme: { color: "#023727" },
      } };
    },
    verifyPayment: async (response) => {
      const verification = await fetch("/api/partners/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(response) });
      const result = await verification.json();
      if (!verification.ok) throw new Error(result.error);
      return { paymentId: response.razorpay_payment_id };
    },
    onSuccess: () => { setMessage("Thank you! Your payment is confirmed and your company is now listed among our partners."); router.refresh(); },
    onError: (error) => setError(error.message),
  });
  const busy = submitting || payment.isSubmitting && payment.state.status !== "success";
  const verificationFailed = payment.state.status === "error" && !payment.state.retryable;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current || busy || verificationFailed) return;
    lock.current = true;
    setError("");
    const form = new FormData(event.currentTarget);
    const logo = form.get("logo");
    if (!(logo instanceof File) || !logo.size || logo.size > 2 * 1024 * 1024) {
      setError("Please upload a company logo under 2 MB."); lock.current = false; return;
    }
    try {
      if (mode === "PAID") await payment.startPayment(form);
      else {
        setSubmitting(true);
        await submitApplication(form);
        setMessage("Your partnership request has been submitted. Our team will review it before your company appears on the homepage.");
      }
    } catch (error) { setError(error instanceof Error ? error.message : "Please try again."); }
    finally { setSubmitting(false); lock.current = false; }
  }

  return <Dialog open={open && payment.state.status !== "modal_open"} onOpenChange={(next) => { if (!busy) setOpen(next); }}>
    <DialogTrigger asChild><button type="button" className={styles.cta}>Become a Partner <ArrowRight size={17} aria-hidden="true" /></button></DialogTrigger>
    <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl" showCloseButton={!busy}>
      <DialogTitle className="font-serif text-2xl text-[#023727]">Become a partner</DialogTitle>
      <DialogDescription>Support our mission and introduce your company to our community.</DialogDescription>
      {message ? <div className="space-y-5"><p role="status" className="rounded-xl bg-green-50 p-4 text-green-900">{message}</p><Button onClick={() => setOpen(false)}>Done</Button></div> : <form onSubmit={submit} className="space-y-4">
        <fieldset disabled={busy || verificationFailed} className="space-y-4">
          <legend className="mb-2 text-sm font-semibold">Choose how to join</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {[{ value: "PAID", title: "Pay ₹1,100", detail: "One-time payment. Listed automatically after confirmation." }, { value: "REQUEST", title: "Request partnership", detail: "No payment. Listed after admin approval." }].map((option) => <label key={option.value} className={`cursor-pointer rounded-xl border p-4 text-sm ${mode === option.value ? "border-[#023727] bg-green-50" : "border-neutral-200"}`}>
              <input type="radio" name="mode" value={option.value} checked={mode === option.value} onChange={() => setMode(option.value)} className="mr-2" />
              <span className="font-semibold">{option.title}</span><span className="mt-2 block text-neutral-600">{option.detail}</span>
            </label>)}
          </div>
          <div className="space-y-2"><Label htmlFor="application-name">Company name *</Label><Input id="application-name" name="name" required maxLength={120} autoComplete="organization" /></div>
          <div className="space-y-2"><Label htmlFor="application-href">Company website *</Label><Input id="application-href" name="href" type="url" required maxLength={2048} placeholder="https://example.com" /></div>
          <div className="space-y-2"><Label htmlFor="application-logo">Company logo *</Label><Input id="application-logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp" required aria-describedby="logo-help" /><p id="logo-help" className="text-xs text-neutral-500">PNG, JPG or WebP, up to 2 MB. A clear logo works best.</p></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="application-email">Contact email *</Label><Input id="application-email" name="email" type="email" required maxLength={254} autoComplete="email" /></div>
            <div className="space-y-2"><Label htmlFor="application-phone">Phone (optional)</Label><Input id="application-phone" name="phone" type="tel" maxLength={30} autoComplete="tel" /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="application-message">About your company (optional)</Label><textarea id="application-message" name="message" maxLength={2000} rows={3} className="w-full rounded-md border p-3 text-sm" /></div>
          <p className="text-xs text-neutral-500">Your company name, logo and website will be public when listed. Contact details are only visible to our team.</p>
          <Button type="submit" className="w-full">{busy ? (payment.state.status === "verifying" ? "Confirming payment…" : "Please wait…") : mode === "PAID" ? "Continue to pay ₹1,100" : "Submit partnership request"}</Button>
        </fieldset>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      </form>}
    </DialogContent>
  </Dialog>;
}
