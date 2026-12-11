import type { FieldErrors, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { motion } from "framer-motion";
import { CheckCircle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TaxBenefitChoice } from "./TaxBenefitChoice";
import type { AutopayFormData } from "@/logic/payment-payloads";

/** Success confirmation screen after autopay subscription verification. */
export function AutopaySuccessView({
  amount, frequency, wants80G, onReset,
}: {
  amount: number;
  frequency: AutopayFormData["frequency"];
  wants80G: boolean | undefined;
  onReset: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white/80 backdrop-blur-md rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] p-12 text-center border border-white"
    >
      <div className="w-24 h-24 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto mb-8 shadow-sm">
        <CheckCircle className="w-12 h-12 text-emerald-500" />
      </div>
      <h2 className="font-serif text-4xl font-bold text-brand-neutral-800 mb-4 tracking-tight">Subscription Activated!</h2>
      <p className="text-brand-neutral-600 text-lg mb-8 leading-relaxed">
        Your autopay subscription is now active. You will be charged ₹{amount} every{" "}
        {frequency === "WEEKLY" ? "week" : frequency === "MONTHLY" ? "month" : "year"}.
      </p>
      <p className="text-brand-neutral-500 text-base mb-8">
        {wants80G ? "Your future donation receipts will include your 80G details." : "Your future donations will receive regular receipts."}
      </p>
      <Button onClick={onReset} className="gap-2 bg-emerald-600 hover:bg-emerald-700">
        <RotateCw className="w-4 h-4" />Set Up Another Subscription
      </Button>
    </motion.div>
  );
}

/** Frequency selector, amount input, and purpose dropdown for autopay. */
export function AutopayFrequencyAndAmount({
  watchedFrequency, setValue, register, amountError, purposes, purposeValue,
}: {
  watchedFrequency: AutopayFormData["frequency"];
  setValue: UseFormSetValue<AutopayFormData>;
  register: UseFormRegister<AutopayFormData>;
  amountError?: string;
  purposes: string[];
  purposeValue: string;
}) {
  return (
    <>
      <div>
        <Label className="text-brand-neutral-700 font-semibold mb-3 block">Donation Frequency *</Label>
        <div className="grid grid-cols-3 gap-3">
          {(["WEEKLY", "MONTHLY", "YEARLY"] as const).map((freq) => (
            <button
              key={freq}
              type="button"
              onClick={() => setValue("frequency", freq)}
              className={`py-3 px-4 rounded-xl border-2 font-medium text-sm transition-all duration-200 ${
                watchedFrequency === freq
                  ? "border-brand-accent-500 bg-brand-accent-50 text-brand-accent-700 font-semibold"
                  : "border-brand-neutral-200 bg-white text-brand-neutral-600 hover:border-brand-neutral-300"
              }`}
            >
              {freq === "WEEKLY" ? "Weekly" : freq === "MONTHLY" ? "Monthly" : "Yearly"}
            </button>
          ))}
        </div>
      </div>
      <div>
        <Label htmlFor="amount" className="text-brand-neutral-700 font-semibold mb-2 block">Amount (₹) *</Label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-neutral-400 font-bold text-lg">₹</span>
          <Input id="amount" type="number" placeholder="Enter amount" className="pl-8 text-lg font-semibold h-12 rounded-xl border-brand-neutral-200 focus:border-brand-accent-500" {...register("amount", { valueAsNumber: true })} />
        </div>
        {amountError && <p className="text-red-500 text-sm mt-1">{amountError}</p>}
      </div>
      <div>
        <Label htmlFor="purpose" className="text-brand-neutral-700 font-semibold mb-2 block">Cause / Purpose</Label>
        <Select value={purposeValue} onValueChange={(value) => setValue("purpose", value)}>
          <SelectTrigger className="h-12 rounded-xl border-brand-neutral-200"><SelectValue placeholder="Select a cause (Optional)" /></SelectTrigger>
          <SelectContent>{purposes.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
        </Select>
      </div>
    </>
  );
}

/** Donor details, 80G preference, PAN, and optional message for autopay. */
export function AutopayDonorFields({
  register, errors, wants80G, setValue,
}: {
  register: UseFormRegister<AutopayFormData>;
  errors: FieldErrors<AutopayFormData>;
  wants80G: boolean | undefined;
  setValue: UseFormSetValue<AutopayFormData>;
}) {
  return (
    <div className="pt-2 border-t border-brand-neutral-100">
      <h3 className="text-sm font-semibold text-brand-neutral-800 mb-4 uppercase tracking-wider">Donor Details</h3>
      <div className="space-y-4">
        <div>
          <Label htmlFor="donorName" className="text-brand-neutral-700 text-sm mb-1 block">Full Name *</Label>
          <Input id="donorName" placeholder="Enter your full name" {...register("donorName")} className="h-11 rounded-lg border-brand-neutral-200" />
          {errors.donorName && <p className="text-red-500 text-sm mt-1">{errors.donorName.message}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="donorEmail" className="text-brand-neutral-700 text-sm mb-1 block">Email Address *</Label>
            <Input id="donorEmail" type="email" placeholder="your@email.com" {...register("donorEmail")} className="h-11 rounded-lg border-brand-neutral-200" />
            {errors.donorEmail && <p className="text-red-500 text-sm mt-1">{errors.donorEmail.message}</p>}
          </div>
          <div>
            <Label htmlFor="donorPhone" className="text-brand-neutral-700 text-sm mb-1 block">Phone Number (Optional)</Label>
            <Input id="donorPhone" placeholder="10-digit mobile number" {...register("donorPhone")} className="h-11 rounded-lg border-brand-neutral-200" />
            {errors.donorPhone && <p className="text-red-500 text-sm mt-1">{errors.donorPhone.message}</p>}
          </div>
        </div>
        <TaxBenefitChoice id="autopay" value={wants80G} onChange={(value) => {
          setValue("wants80G", value, { shouldValidate: true });
          if (!value) setValue("donorPAN", "", { shouldValidate: true });
        }} />
        {errors.wants80G && <p className="text-red-500 text-sm mt-1">Please choose whether you want the 80G benefit.</p>}
        {wants80G && (
          <div>
            <Label htmlFor="donorPAN" className="text-brand-neutral-700 text-sm mb-1 block">PAN Number *</Label>
            <Input id="donorPAN" placeholder="ABCDE1234F" autoComplete="off" maxLength={10} aria-invalid={!!errors.donorPAN} {...register("donorPAN")} className="h-11 rounded-lg border-brand-neutral-200 uppercase" />
            {errors.donorPAN && <p className="text-red-500 text-sm mt-1">{errors.donorPAN.message}</p>}
          </div>
        )}
        <div>
          <Label htmlFor="message" className="text-brand-neutral-700 text-sm mb-1 block">Message (Optional)</Label>
          <Textarea id="message" placeholder="Leave a message of encouragement..." rows={3} {...register("message")} className="rounded-lg border-brand-neutral-200 resize-none" />
          {errors.message && <p className="text-red-500 text-sm mt-1">{errors.message.message}</p>}
        </div>
      </div>
    </div>
  );
}
