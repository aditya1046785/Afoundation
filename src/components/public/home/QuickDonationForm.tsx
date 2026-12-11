import type { FormEvent } from "react";
import { homeGaramond } from "./homeFonts";
import { LockKeyhole, ArrowRight, QrCode, CreditCard, Globe } from "lucide-react";

interface QuickDonationFormProps {
  amount: string;
  formattedAmount: string;
  wants80G: boolean | null;
  onAmountChange: (value: string) => void;
  onWants80GChange: (value: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const inputClass =
  "w-full px-4 py-2.5 bg-[#ffffff] rounded-[4px] text-sm leading-5 text-[#1c1c19] placeholder:text-[#5c665f] focus:outline-none focus:bg-[#f6f3ee] shadow-sm";
const labelClass =
  "block text-[11px] leading-[14px] tracking-[0.06em] text-[#414944] mb-1 font-semibold";

export function QuickDonationForm({
  amount,
  formattedAmount,
  wants80G,
  onAmountChange,
  onWants80GChange,
  onSubmit,
}: QuickDonationFormProps) {
  return (
    <form onSubmit={onSubmit} className="max-w-2xl mx-auto space-y-4 pt-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="quick-donorName">
            Full Name
          </label>
          <input
            className={inputClass}
            placeholder="e.g. Rameshwar Sharma"
            required
            type="text"
            id="quick-donorName"
            name="donorName"
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="quick-donorPhone">
            WhatsApp Number (For Instant Receipt)
          </label>
          <input
            className={inputClass}
            placeholder="+91 98XXX XXXXX"
            required
            type="tel"
            id="quick-donorPhone"
            name="donorPhone"
          />
        </div>
      </div>

      <fieldset className="rounded-lg border border-[#d8d4cd] p-3 text-sm text-[#1c1c19]">
        <legend className="px-1 font-semibold">Do you want the 80G tax benefit?</legend>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2">
            <input type="radio" name="quick-80g" required checked={wants80G === true} onChange={() => onWants80GChange(true)} />
            Yes, I want an 80G receipt
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="quick-80g" required checked={wants80G === false} onChange={() => onWants80GChange(false)} />
            No, a regular receipt is fine
          </label>
        </div>
      </fieldset>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="quick-donorEmail">
            Email Address
          </label>
          <input
            className={inputClass}
            placeholder="rameshwar@domain.com"
            required
            type="email"
            id="quick-donorEmail"
            name="donorEmail"
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="quick-donorPAN">
            PAN Number {wants80G ? "*" : ""}
          </label>
          <input
            className={`${inputClass} uppercase`}
            placeholder="ABCDE1234F"
            type="text"
            id="quick-donorPAN"
            name="donorPAN"
            required={wants80G === true}
            disabled={wants80G !== true}
            maxLength={10}
            pattern="[A-Za-z]{5}[0-9]{4}[A-Za-z]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <label htmlFor="custom-amount-input" className="text-xs leading-4 tracking-[0.04em] font-semibold text-[#414944]">
          Custom Amount (₹):
        </label>
        <input
          className={`${homeGaramond.variable} w-36 px-3 py-2 bg-[#ffffff] rounded-[4px] font-[family-name:var(--font-home-heading)] text-[22px] leading-[30px] text-[#023727] font-bold focus:outline-none shadow-sm`}
          id="custom-amount-input"
          min="100"
          onChange={(event) => onAmountChange(event.target.value)}
          type="number"
          value={amount}
          required
          step="1"
        />
        <span className="text-[11px] leading-[14px] tracking-[0.06em] font-bold text-[#5c665f]">
          Minimum ₹100
        </span>
      </div>

      <div className="pt-4">
        <button
          className="w-full py-4 bg-[#ab3600] text-[#ffffff] rounded-[8px] text-sm leading-5 tracking-[0.02em] font-semibold shadow-lg hover:bg-[#983000] transition-all flex items-center justify-center gap-3 transform active:scale-[0.98]"
          type="submit"
        >
          <LockKeyhole aria-hidden="true" className="shrink-0 size-[22px]" />
          <span id="donate-btn-text">Proceed to Sacred Offering (₹{formattedAmount})</span>
          <ArrowRight aria-hidden="true" className="shrink-0 size-[20px]" />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 text-[#5c665f] text-[11px] leading-[14px] tracking-[0.06em] font-bold pt-2">
        <span className="flex items-center gap-1">
          <QrCode aria-hidden="true" className="shrink-0 size-[16px] text-[#023727]" />
          Instant UPI (GPay, PhonePe, Paytm QR)
        </span>
        <span>•</span>
        <span className="flex items-center gap-1">
          <CreditCard aria-hidden="true" className="shrink-0 size-[16px] text-[#023727]" />
          All Debit/Credit Cards &amp; NetBanking
        </span>
        <span>•</span>
        <span className="flex items-center gap-1">
          <Globe aria-hidden="true" className="shrink-0 size-[16px] text-[#023727]" />
          FCRA For Overseas Devotees
        </span>
      </div>
    </form>
  );
}
