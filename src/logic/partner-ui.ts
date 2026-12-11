import { partnerSchema, type Partner } from "@/lib/partners";

export interface PartnerFormValues {
  name: string;
  src: string;
  href: string;
}

export interface PartnerOrderPayload {
  orderId: string;
  key: string;
  amount: number;
}

export interface RazorpayVerificationPayload {
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
}

const MAX_LOGO_BYTES = 2 * 1024 * 1024;

/** Validate partner form fields and insert or update a partner in the list. */
export function validateAndUpsertPartner(
  partners: Partner[],
  form: PartnerFormValues,
  editingId: string | null,
): { ok: true; partners: Partner[] } | { ok: false; error: string } {
  const parsed = partnerSchema.safeParse({
    ...form,
    id: editingId || crypto.randomUUID(),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: !form.src ? "Upload a company logo first." : parsed.error.issues[0].message,
    };
  }
  if (!editingId && partners.length >= 100) {
    return { ok: false, error: "You can add up to 100 partners." };
  }
  const next = editingId
    ? partners.map((partner) => (partner.id === editingId ? parsed.data : partner))
    : [...partners, parsed.data];
  return { ok: true, partners: next };
}

/** Swap a partner item with its neighbor in the given direction (-1 or +1). */
export function movePartnerItem(partners: Partner[], index: number, direction: number): Partner[] {
  const next = [...partners];
  [next[index], next[index + direction]] = [next[index + direction], next[index]];
  return next;
}

/** Remove a partner item by ID. */
export function removePartnerItem(partners: Partner[], id: string): Partner[] {
  return partners.filter((item) => item.id !== id);
}

/** Persist curated partner list via PUT /api/partners. */
export async function saveCuratedPartnersList(partners: Partner[]): Promise<void> {
  const response = await fetch("/api/partners", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(partners),
  });
  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.error || "Unable to save partners.");
  }
}

/** Validate that a partner logo entry is a non-empty File under 2 MB. */
export function validatePartnerLogoFile(logo: FormDataEntryValue | null): string | null {
  if (!(logo instanceof File) || !logo.size || logo.size > MAX_LOGO_BYTES) {
    return "Please upload a company logo under 2 MB.";
  }
  return null;
}

/** Submit multipart partner application form to POST /api/partners/apply. */
export async function submitPartnerApplication(form: FormData) {
  const response = await fetch("/api/partners/apply", { method: "POST", body: form });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Unable to submit application.");
  }
  return result;
}

/** Build Razorpay checkout options for a paid partner application order. */
export function buildPartnerRazorpayOptions(result: PartnerOrderPayload, form: FormData) {
  return {
    orderId: result.orderId,
    razorpayOptions: {
      key: result.key,
      order_id: result.orderId,
      amount: result.amount,
      currency: "INR",
      name: "Nirashray Foundation",
      description: "Company partnership — ₹1,100",
      prefill: {
        name: String(form.get("name")),
        email: String(form.get("email")),
        contact: String(form.get("phone") || ""),
      },
      theme: { color: "#023727" },
    },
  };
}

/** Verify a partner application Razorpay payment via POST /api/partners/verify. */
export async function verifyPartnerApplicationPayment(response: RazorpayVerificationPayload) {
  const verification = await fetch("/api/partners/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(response),
  });
  const result = await verification.json();
  if (!verification.ok) {
    throw new Error(result.error);
  }
  return { paymentId: response.razorpay_payment_id };
}
