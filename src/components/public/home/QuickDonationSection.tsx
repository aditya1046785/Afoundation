"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { homeManrope, homeGaramond } from "./homeFonts";
import styles from "./HomeDesign.module.css";
import { BadgeCheck, PawPrint, GraduationCap, Soup, HandHeart } from "lucide-react";
import {
  buildQuickDonateUrl,
  extractQuickDonorFields,
  isValidQuickDonationAmount,
  writeQuickDonationSession,
} from "@/logic/payment-payloads";
import {
  getQuickImpactDescription,
  QUICK_AMOUNTS,
  QUICK_CAUSES,
  type QuickCauseIcon,
} from "./quickDonationData";
import { QuickDonationForm } from "./QuickDonationForm";

function CauseIcon({ icon }: { icon: QuickCauseIcon }) {
  if (icon === "paw") return <PawPrint aria-hidden="true" className="shrink-0 size-[18px]" />;
  if (icon === "graduation") return <GraduationCap aria-hidden="true" className="shrink-0 size-[18px]" />;
  if (icon === "soup") return <Soup aria-hidden="true" className="shrink-0 size-[18px]" />;
  return <HandHeart aria-hidden="true" className="shrink-0 size-[18px]" />;
}

export function QuickDonationSection() {
  const router = useRouter();
  const [cause, setCause] = useState("Gauseva Chara");
  const [amount, setAmount] = useState("1100");
  const [wants80G, setWants80G] = useState<boolean | null>(null);
  const numericAmount = Number(amount);
  const formattedAmount = (Number.isFinite(numericAmount) ? numericAmount : 0).toLocaleString("en-IN");
  const impactDescription = getQuickImpactDescription(cause, numericAmount, formattedAmount);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (wants80G === null || !isValidQuickDonationAmount(numericAmount)) return;
    const donor = extractQuickDonorFields(new FormData(event.currentTarget), wants80G);
    writeQuickDonationSession(donor, wants80G);
    router.push(buildQuickDonateUrl(cause, amount));
  }

  return (
    <section
      data-home-section="donation"
      className={`${styles.section} ${homeManrope.variable} ${homeGaramond.variable} w-full py-20 bg-[#fcf9f4]`}
      id="quick-donation"
    >
      <div className="max-w-5xl mx-auto px-6">
        <div className={styles.donationPanel}>
          <div className="text-center max-w-2xl mx-auto mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[2px] bg-[#ffdbcf]/50 text-[#ab3600] text-xs leading-4 tracking-[0.04em] font-bold mb-3">
              <BadgeCheck aria-hidden="true" className="shrink-0 size-[16px]" />
              <span>80G tax benefit available on request</span>
            </div>
            <h2 className="font-[family-name:var(--font-home-heading)] text-[32px] leading-10 sm:text-5xl sm:leading-[56px] tracking-[-0.015em] font-semibold text-[#023727]">
              Seva Sankalp Yajna
            </h2>
            <p className="text-sm leading-5 text-[#414944] mt-2">
              Your sacred offering directly funds feed, medicine, tuition kits,
              and hot meals. Choose an 80G receipt at checkout if you need the tax benefit.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {QUICK_CAUSES.map((item) => (
              <button
                key={item.value}
                className={`px-4 py-2.5 rounded-[4px] text-xs font-bold transition-all flex items-center gap-2 ${cause === item.value ? "bg-[#023727] text-white shadow-sm" : "bg-[#f0ede9] text-[#1c1c19] hover:bg-[#ebe8e3]"}`}
                onClick={() => setCause(item.value)}
                aria-pressed={cause === item.value}
                type="button"
              >
                <CauseIcon icon={item.icon} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="space-y-6">
            <p
              id="offering-amount-label"
              className="block text-xs leading-4 tracking-[0.04em] text-[#414944] font-bold text-center uppercase tracking-wide"
            >
              Select Offering Amount
            </p>
            <div
              role="group"
              aria-labelledby="offering-amount-label"
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto"
            >
              {QUICK_AMOUNTS.map((item) => (
                <button
                  key={item.value}
                  className={`amount-btn p-3.5 rounded-[8px] bg-[#f6f3ee] ${item.featured ? "" : "hover:bg-[#f0ede9]"} text-center transition-all`}
                  onClick={() => setAmount(item.value)}
                  aria-pressed={amount === item.value}
                  type="button"
                >
                  <span className={`font-[family-name:var(--font-home-heading)] text-[22px] leading-[30px] ${item.featured ? "text-[#ab3600]" : "text-[#023727]"} font-bold block`}>
                    {item.display}
                  </span>
                  <span className={`text-[11px] leading-[14px] tracking-[0.06em] font-bold ${item.featured ? "text-[#390c00]" : "text-[#5c665f]"}`}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="max-w-2xl mx-auto p-4 rounded-[8px] bg-[#f6f3ee] flex items-center gap-3">
              <HandHeart aria-hidden="true" className="shrink-0 size-[24px] text-[#ab3600]" />
              <p className="text-sm leading-5 text-[#1c1c19]" id="impact-text" aria-live="polite">
                <strong className="font-semibold text-[#023727]">Your ₹{formattedAmount} gift:</strong>{" "}
                {impactDescription}
              </p>
            </div>

            <QuickDonationForm
              amount={amount}
              formattedAmount={formattedAmount}
              wants80G={wants80G}
              onAmountChange={setAmount}
              onWants80GChange={setWants80G}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
