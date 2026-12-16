"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FieldErrors, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { donationSchema } from "@/lib/validations";
import { toast } from "sonner";
import { Heart, Loader2 } from "lucide-react";
import { usePaymentFlow } from "@/hooks/usePaymentFlow";
import {
  buildDonatePurposeOptions,
  normalizeDonationPayload,
  readQuickDonationSession,
  resolveSelectedPurpose,
  type DonationFormData,
} from "@/logic/payment-payloads";
import { DonationSuccess } from "./DonationSuccess";
import { DonateAmountSection, DonateContextBanners, DonateDonorFields } from "./DonateFormSections";

interface DonateFormProps {
  presetAmounts: number[];
  purposes: string[];
  event?: { id: string; title: string; minimumDonation: number };
}

interface CreateOrderResponseData {
  orderId: string;
  amount: number;
  currency: string;
  donationId: string;
  receiptNumber: string;
}

export function DonateForm({ presetAmounts, purposes, event }: DonateFormProps) {
  const searchParams = useSearchParams();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const { register, handleSubmit, setValue, control, formState: { errors } } = useForm<DonationFormData>({
    resolver: zodResolver(donationSchema),
    defaultValues: { amount: 1000, donorName: "", donorEmail: "", donorPhone: "", donorPAN: "", purpose: "", message: "", referralCode: undefined },
  });

  const purposeValue = useWatch({ control, name: "purpose" });
  const watchedAmount = useWatch({ control, name: "amount" });
  const wants80G = useWatch({ control, name: "wants80G" });
  const referralCode = searchParams.get("ref")?.trim() || "";
  const campaignId = searchParams.get("campaign")?.trim() || "";
  const campaignTitle = searchParams.get("campaignTitle")?.trim() || "";
  const selectedPurpose = resolveSelectedPurpose({
    eventTitle: event?.title,
    customPurpose: searchParams.get("purpose")?.trim() || "",
    campaignTitle,
    causeSlug: searchParams.get("cause"),
  });
  const purposeOptions = useMemo(() => buildDonatePurposeOptions(selectedPurpose, purposes), [selectedPurpose, purposes]);

  useEffect(() => { setValue("referralCode", referralCode || undefined); }, [referralCode, setValue]);
  useEffect(() => { if (selectedPurpose) setValue("purpose", selectedPurpose); }, [selectedPurpose, setValue]);
  useEffect(() => {
    const name = searchParams.get("name")?.trim();
    const email = searchParams.get("email")?.trim();
    const phone = searchParams.get("phone")?.trim();
    const pan = searchParams.get("pan")?.trim();
    const amountParam = searchParams.get("amount") || "";
    if (name) setValue("donorName", name);
    if (email) setValue("donorEmail", email);
    if (phone) setValue("donorPhone", phone);
    if (pan) setValue("donorPAN", pan);
    const amount = Number(amountParam);
    if (amountParam && Number.isFinite(amount) && amount >= 1) { setValue("amount", amount); }
  }, [searchParams, setValue]);

  useEffect(() => {
    const donor = readQuickDonationSession();
    if (!donor) return;
    if (typeof donor.wants80G === "boolean") setValue("wants80G", donor.wants80G);
    for (const field of ["donorName", "donorPhone", "donorEmail", "donorPAN"] as const) {
      if (typeof donor[field] === "string") setValue(field, donor[field] as string);
    }
  }, [setValue]);

  useEffect(() => {
    if (event) { setValue("amount", event.minimumDonation); }
  }, [event, setValue]);

  const { state, isSubmitting, startPayment, reset } = usePaymentFlow<DonationFormData, CreateOrderResponseData>({
    createOrder: async (data) => {
      const payload = normalizeDonationPayload(data, { event, campaignId, campaignTitle });
      const res = await fetch("/api/donations/create-order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const responseData = await res.json().catch(() => null);
      if (!responseData || res.status >= 500) throw new Error("We could not start your payment. Please try again.");
      if (!responseData.success || !responseData.data) throw new Error(responseData.error || "Failed to create order");
      const orderData = responseData.data;
      return {
        orderId: orderData.orderId,
        razorpayOptions: {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: orderData.amount,
          currency: "INR",
          name: "Nirashray Foundation",
          description: data.purpose || "Donation",
          order_id: orderData.orderId,
          prefill: { name: data.donorName, email: data.donorEmail, contact: data.donorPhone || "" },
          theme: { color: "#ab3600" },
        },
        context: orderData,
      };
    },
    verifyPayment: async (response) => {
      const verifyRes = await fetch("/api/donations/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(response) });
      const verifyData = await verifyRes.json().catch(() => null);
      if (!verifyData || verifyRes.status >= 500) throw new Error("We could not confirm your payment yet. Please contact support if you were charged.");
      if (!verifyData.success) throw new Error(verifyData.error || "Payment verification failed. Please contact support.");
      return { paymentId: (response.razorpay_payment_id || verifyData?.data?.paymentId) as string, receiptNumber: verifyData?.data?.receiptNumber as string | undefined, data: verifyData };
    },
    onSuccess: (result) => {
      toast.success("Thank you for your donation! Preparing your receipt download...");
      if (result.receiptNumber && result.paymentId) {
        const receiptUrl = `/api/receipts/${encodeURIComponent(result.receiptNumber)}/pdf?paymentId=${encodeURIComponent(result.paymentId)}`;
        setTimeout(() => { window.location.assign(receiptUrl); }, 900);
      }
    },
  });

  const submitDonation = handleSubmit(
    async (data) => {
      if (event && data.amount < event.minimumDonation) { toast.error(`Minimum donation is ₹${event.minimumDonation}`); return; }
      await startPayment(data);
    },
    (formErrors: FieldErrors<DonationFormData>) => {
      toast.error("Please fill all required fields correctly.");
      console.warn("Donate form validation failed", formErrors);
    },
  );

  if (state.status === "success") return <DonationSuccess wants80G={wants80G} onReset={reset} />;

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] p-8 md:p-12 border border-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-accent-50 rounded-full blur-3xl opacity-50 pointer-events-none" />
      <div className="flex items-center justify-between mb-8 relative z-10">
        <h2 className="font-serif text-3xl md:text-4xl font-bold text-brand-neutral-800 tracking-tight">Make a Donation</h2>
        <span className="text-brand-neutral-400 text-sm tracking-widest uppercase font-medium">Secure</span>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); submitDonation(); }} className="space-y-8 relative z-10">
        <DonateContextBanners referralCode={referralCode} event={event} campaignId={campaignId} campaignTitle={campaignTitle} />
        <DonateAmountSection
          presetAmounts={presetAmounts} event={event} selectedAmount={selectedAmount === watchedAmount ? selectedAmount : null} watchedAmount={watchedAmount}
          setSelectedAmount={setSelectedAmount} setValue={setValue} register={register} errorMessage={errors.amount?.message}
          purposeOptions={purposeOptions} purposeValue={purposeValue || ""}
        />
        <DonateDonorFields register={register} errors={errors} wants80G={wants80G} setValue={setValue} />
        {state.status === "error" && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center"><p className="text-red-600 text-sm font-medium">{state.message}</p></div>
        )}
        <div className="pt-4">
          <button type="button" onClick={() => submitDonation()} disabled={isSubmitting} className="w-full inline-flex items-center justify-center gap-2 bg-brand-neutral-900 hover:bg-brand-neutral-800 text-white rounded-2xl py-8 text-xl font-bold shadow-xl shadow-brand-neutral-900/10 transition-all duration-300 hover:scale-[1.02] group cursor-pointer active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-75 disabled:hover:scale-100">
            {isSubmitting ? (
              <><Loader2 className="w-5 h-5 mr-3 animate-spin text-brand-accent-500" />{state.status === "creating" ? "Preparing Payment..." : state.status === "verifying" ? "Verifying Payment..." : "Processing Payment..."}</>
            ) : (
              <>Donate ₹{(watchedAmount || 0).toLocaleString("en-IN")}<Heart className="w-5 h-5 ml-3 fill-brand-accent-500 text-brand-accent-500 transition-transform group-hover:scale-110" /></>
            )}
          </button>
          <p className="text-center text-xs font-medium text-brand-neutral-400 mt-6 tracking-wide">100% SECURE PAYMENT POWERED BY RAZORPAY.</p>
        </div>
      </form>
    </div>
  );
}
