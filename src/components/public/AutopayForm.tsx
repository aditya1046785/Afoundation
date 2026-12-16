"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { FieldErrors, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { autopaySchema } from "@/lib/validations";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Heart, Loader2 } from "lucide-react";
import { usePaymentFlow } from "@/hooks/usePaymentFlow";
import { normalizeAutopayPayload, type AutopayFormData } from "@/logic/payment-payloads";
import { AutopayDonorFields, AutopayFrequencyAndAmount, AutopaySuccessView } from "./AutopayFormSections";

interface CreateSubscriptionResponseData {
  subscriptionId: string;
  razorpaySubscriptionId: string;
  amount: number;
  frequency: string;
}

export function AutopayForm({ purposes }: { purposes: string[] }) {
  const searchParams = useSearchParams();
  const { register, handleSubmit, setValue, control, formState: { errors } } = useForm<AutopayFormData>({
    resolver: zodResolver(autopaySchema),
    defaultValues: { amount: 500, frequency: "MONTHLY", donorName: "", donorEmail: "", donorPhone: "", donorPAN: "", purpose: "", message: "", referralCode: undefined },
  });

  const purposeValue = useWatch({ control, name: "purpose" });
  const watchedAmount = useWatch({ control, name: "amount" });
  const watchedFrequency = useWatch({ control, name: "frequency" });
  const wants80G = useWatch({ control, name: "wants80G" });
  const submitLabel = watchedFrequency === "WEEKLY" ? "Start Weekly Donation" : watchedFrequency === "MONTHLY" ? "Start Monthly Donation" : "Start Yearly Donation";
  const referralCode = searchParams.get("ref")?.trim() || "";

  useEffect(() => { setValue("referralCode", referralCode || undefined); }, [referralCode, setValue]);
  useEffect(() => {
    const name = searchParams.get("name")?.trim();
    const email = searchParams.get("email")?.trim();
    const phone = searchParams.get("phone")?.trim();
    const pan = searchParams.get("pan")?.trim();
    if (name) setValue("donorName", name);
    if (email) setValue("donorEmail", email);
    if (phone) setValue("donorPhone", phone);
    if (pan) setValue("donorPAN", pan);
  }, [searchParams, setValue]);

  const { state, isSubmitting, startPayment, reset } = usePaymentFlow<AutopayFormData, CreateSubscriptionResponseData>({
    createOrder: async (data) => {
      const payload = normalizeAutopayPayload(data);
      const res = await fetch("/api/autopay/create-subscription", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const responseData = await res.json().catch(() => null);
      if (!responseData || res.status >= 500) throw new Error("We could not start your subscription. Please try again.");
      if (!responseData.success || !responseData.data) throw new Error(responseData.error || "Failed to create autopay subscription");
      const subscriptionData = responseData.data;
      return {
        orderId: subscriptionData.razorpaySubscriptionId,
        razorpayOptions: {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          subscription_id: subscriptionData.razorpaySubscriptionId,
          name: "Nirashray Foundation",
          description: `Autopay ${data.frequency.toLowerCase()} donation - ₹${data.amount}`,
          prefill: { name: data.donorName, email: data.donorEmail, contact: data.donorPhone || "" },
          theme: { color: "#ab3600" },
        },
        context: subscriptionData,
      };
    },
    verifyPayment: async (response, context) => {
      const verifyRes = await fetch("/api/autopay/verify-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId: context?.subscriptionId, razorpayPaymentId: response.razorpay_payment_id, razorpaySignature: response.razorpay_signature }),
      });
      const verifyData = await verifyRes.json().catch(() => null);
      if (!verifyData || verifyRes.status >= 500) throw new Error("We could not confirm your subscription yet. Please contact support if you were charged.");
      if (!verifyData.success) throw new Error(verifyData.error || "Subscription verification failed. Please contact support.");
      return { paymentId: response.razorpay_payment_id, data: verifyData };
    },
    onSuccess: () => toast.success("Autopay subscription activated! You will be charged on the scheduled date."),
  });

  const submitAutopay = handleSubmit(
    async (data) => startPayment(data),
    (formErrors: FieldErrors<AutopayFormData>) => {
      toast.error("Please fill all required fields correctly.");
      console.warn("Autopay form validation failed", formErrors);
    },
  );

  if (state.status === "success") {
    return <AutopaySuccessView amount={watchedAmount} frequency={watchedFrequency} wants80G={wants80G} onReset={reset} />;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-brand-neutral-100 p-8 md:p-10">
        {referralCode && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
            <p className="text-sm text-emerald-800 font-medium"><span className="font-semibold">Referral Applied:</span> {referralCode}</p>
          </div>
        )}
        <form onSubmit={(e) => { e.preventDefault(); submitAutopay(); }} className="space-y-6">
          <AutopayFrequencyAndAmount watchedFrequency={watchedFrequency} setValue={setValue} register={register} amountError={errors.amount?.message} purposes={purposes} purposeValue={purposeValue || ""} />
          <AutopayDonorFields register={register} errors={errors} wants80G={wants80G} setValue={setValue} />
          {state.status === "error" && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-center"><p className="text-sm text-red-600 font-medium">{state.message}</p></div>
          )}
          <motion.div layout className="p-4 bg-gradient-to-r from-brand-accent-50 to-orange-50 rounded-xl border border-brand-accent-200/50">
            <p className="text-sm text-brand-neutral-600">
              <span className="font-semibold text-brand-accent-900">Subscription Summary:</span> You will be charged{" "}
              <span className="font-semibold text-brand-accent-900">₹{watchedAmount || 500}</span> every{" "}
              <span className="font-semibold text-brand-accent-900">{watchedFrequency === "WEEKLY" ? "week" : watchedFrequency === "MONTHLY" ? "month" : "yearly"}</span> until you cancel.
            </p>
          </motion.div>
          <Button type="submit" disabled={isSubmitting} className="w-full h-12 rounded-xl bg-gradient-to-r from-brand-accent-500 to-orange-500 hover:from-brand-accent-600 hover:to-orange-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50">
            {isSubmitting ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{state.status === "creating" ? "Setting Up Subscription..." : state.status === "verifying" ? "Verifying Subscription..." : "Processing..."}</>
            ) : (
              <><Heart className="w-4 h-4 mr-2 fill-current" />{submitLabel}</>
            )}
          </Button>
        </form>
      </div>
    </motion.div>
  );
}
