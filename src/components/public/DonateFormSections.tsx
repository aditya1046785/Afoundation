import type { FieldErrors, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TaxBenefitChoice } from "./TaxBenefitChoice";
import type { DonationFormData } from "@/logic/payment-payloads";

/** Referral, event, and crowdfunding attribution banners. */
export function DonateContextBanners({
  referralCode, event, campaignId, campaignTitle,
}: {
  referralCode: string;
  event?: { id: string; title: string; minimumDonation: number };
  campaignId: string;
  campaignTitle: string;
}) {
  return (
    <>
      {referralCode && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-emerald-700 uppercase tracking-widest">Referral Applied</p>
          <p className="text-sm text-emerald-900 mt-1">This donation is linked to member code: <span className="font-bold">{referralCode}</span></p>
        </div>
      )}
      {event && (
        <div className="mb-6 rounded-2xl bg-[#18243c] p-5 text-white">
          <p className="text-xs uppercase tracking-widest text-orange-200">Event donation</p>
          <h2 className="mt-2 text-xl font-semibold">{event.title}</h2>
          <p className="mt-2 text-sm">Minimum ₹{event.minimumDonation.toLocaleString("en-IN")}. Successful payment automatically registers you for this event.</p>
        </div>
      )}
      {!event && campaignId && campaignTitle && (
        <div className="bg-brand-accent-50 border border-brand-accent-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-brand-accent-700 uppercase tracking-widest">Crowdfunding Campaign</p>
          <p className="text-sm text-brand-accent-900 mt-1">Your donation is linked to: <span className="font-bold">{campaignTitle}</span></p>
        </div>
      )}
    </>
  );
}

/** Preset amount buttons, custom amount input, and cause/purpose selector. */
export function DonateAmountSection({
  presetAmounts, event, selectedAmount, watchedAmount, setSelectedAmount,
  setValue, register, errorMessage, purposeOptions, purposeValue,
}: {
  presetAmounts: number[];
  event?: { id: string; title: string; minimumDonation: number };
  selectedAmount: number | null;
  watchedAmount: number;
  setSelectedAmount: (amount: number | null) => void;
  setValue: UseFormSetValue<DonationFormData>;
  register: UseFormRegister<DonationFormData>;
  errorMessage?: string;
  purposeOptions: string[];
  purposeValue: string;
}) {
  return (
    <>
      <div className="bg-brand-neutral-50/50 p-6 rounded-[1.5rem] border border-brand-neutral-100">
        <Label className="text-sm font-semibold text-brand-neutral-700 mb-4 block tracking-wide">SELECT AMOUNT (₹)</Label>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-4">
          {presetAmounts.filter((amount) => !event || amount >= event.minimumDonation).map((amount) => (
            <motion.button
              key={amount}
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { setSelectedAmount(amount); setValue("amount", amount); }}
              className={`py-4 px-2 rounded-2xl border-2 font-bold text-base transition-all duration-300 shadow-sm ${
                watchedAmount === amount && selectedAmount === amount
                  ? "bg-brand-neutral-800 text-white border-brand-neutral-800 shadow-brand-neutral-800/10"
                  : "bg-white text-brand-neutral-700 border-brand-neutral-200 hover:border-brand-neutral-400"
              }`}
            >
              ₹{amount.toLocaleString("en-IN")}
            </motion.button>
          ))}
        </div>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-neutral-400 font-bold text-lg">₹</span>
          <Input
            {...register("amount", { valueAsNumber: true })}
            type="number"
            min={event?.minimumDonation || 1}
            step="0.01"
            placeholder="Or enter custom amount"
            className="pl-9 h-14 rounded-2xl bg-white border-brand-neutral-200 text-lg font-bold text-brand-neutral-800 focus-visible:ring-brand-accent-500 shadow-sm"
            onChange={(e) => { setSelectedAmount(null); setValue("amount", parseFloat(e.target.value) || 0); }}
          />
        </div>
        {errorMessage && <p className="text-red-500 text-xs mt-2 font-medium">{errorMessage}</p>}
      </div>

      <div>
        <Label className="text-xs font-semibold text-brand-neutral-500 mb-2 block tracking-widest uppercase">Cause / Purpose</Label>
        <Select disabled={!!event} onValueChange={(val) => setValue("purpose", val)} value={purposeValue}>
          <SelectTrigger className="h-12 rounded-xl bg-brand-neutral-50/50 border-brand-neutral-200 text-brand-neutral-700 focus:ring-brand-accent-500">
            <SelectValue placeholder="Select a cause (Optional)" />
          </SelectTrigger>
          <SelectContent>{purposeOptions.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
        </Select>
      </div>
    </>
  );
}

/** Donor contact, 80G tax preference, PAN, and optional message fields. */
export function DonateDonorFields({
  register, errors, wants80G, setValue,
}: {
  register: UseFormRegister<DonationFormData>;
  errors: FieldErrors<DonationFormData>;
  wants80G: boolean | undefined;
  setValue: UseFormSetValue<DonationFormData>;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      <div>
        <Label className="text-xs font-semibold text-brand-neutral-500 mb-2 block tracking-widest uppercase">Full Name *</Label>
        <Input {...register("donorName")} placeholder="Aarav Sharma" className="h-12 rounded-xl bg-brand-neutral-50/50 border-brand-neutral-200 focus-visible:ring-brand-accent-500" />
        {errors.donorName && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.donorName.message}</p>}
      </div>
      <div>
        <Label className="text-xs font-semibold text-brand-neutral-500 mb-2 block tracking-widest uppercase">Email Address *</Label>
        <Input {...register("donorEmail")} type="email" placeholder="aarav@example.com" className="h-12 rounded-xl bg-brand-neutral-50/50 border-brand-neutral-200 focus-visible:ring-brand-accent-500" />
        {errors.donorEmail && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.donorEmail.message}</p>}
      </div>
      <div>
        <Label className="text-xs font-semibold text-brand-neutral-500 mb-2 block tracking-widest uppercase">
          Phone Number<span className="text-brand-neutral-400 font-normal ml-1">(Optional)</span>
        </Label>
        <Input {...register("donorPhone")} type="tel" placeholder="10-digit mobile" className="h-12 rounded-xl bg-brand-neutral-50/50 border-brand-neutral-200 focus-visible:ring-brand-accent-500" />
        {errors.donorPhone && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.donorPhone.message}</p>}
      </div>
      <div className="sm:col-span-2">
        <TaxBenefitChoice id="donation" value={wants80G} onChange={(value) => {
          setValue("wants80G", value, { shouldValidate: true });
          if (!value) setValue("donorPAN", "", { shouldValidate: true });
        }} />
        {errors.wants80G && <p className="text-red-500 text-xs mt-1.5 font-medium">Please choose whether you want the 80G benefit.</p>}
      </div>
      {wants80G && (
        <div className="sm:col-span-2">
          <Label htmlFor="donation-pan" className="text-xs font-semibold text-brand-neutral-500 mb-2 block tracking-widest uppercase">PAN Number *</Label>
          <Input id="donation-pan" {...register("donorPAN")} placeholder="ABCDE1234F" autoComplete="off" maxLength={10} aria-invalid={!!errors.donorPAN} className="uppercase h-12 rounded-xl bg-brand-neutral-50/50 border-brand-neutral-200 focus-visible:ring-brand-accent-500" />
          {errors.donorPAN && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.donorPAN.message}</p>}
        </div>
      )}
      <div className="sm:col-span-2">
        <Label className="text-xs font-semibold text-brand-neutral-500 mb-2 block tracking-widest uppercase">Personal Message (Optional)</Label>
        <Textarea {...register("message")} placeholder="Add a note to your donation..." rows={3} className="rounded-xl bg-brand-neutral-50/50 border-brand-neutral-200 focus-visible:ring-brand-accent-500 resize-none" />
      </div>
    </div>
  );
}
