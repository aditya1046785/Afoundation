"use client";

import { useState } from "react";
import Image from "@/components/ui/site-image";
import Link from "next/link";
import { Clock, Heart, Users } from "lucide-react";
import type { CrowdfundingCause } from "./crowdfundingData";
import styles from "./SacredPillarsSection.module.css";

const format = (value: number) => value.toLocaleString("en-IN");

export function CrowdfundingCard({ cause, daysLeft }: {
  cause: CrowdfundingCause; index: number; daysLeft: number;
}) {
  const [selection, setSelection] = useState<number | "other">(1);
  const [customAmount, setCustomAmount] = useState("");
  const amount = selection === "other" ? Number(customAmount) : cause.amounts[selection];
  const validAmount = Number.isSafeInteger(amount) && amount > 0;
  const percent = cause.goal > 0 ? Math.round(cause.raised / cause.goal * 100) : 0;
  const impactIndex = selection === "other"
    ? Math.max(0, cause.amounts.findLastIndex((preset) => amount >= preset))
    : selection;

  return (
    <div className={styles.cardEntrance}>
      <article className={styles.card} aria-labelledby={`${cause.slug}-title`}>
        <div className={styles.imageWrap}>
          <Image src={cause.image.src} alt={cause.image.alt} fill
            sizes="(max-width: 899px) calc(100vw - 48px), (max-width: 1280px) 33vw, 392px" className={styles.image} />
          <span className={styles.badge}>{cause.slug.split("-").join(" ")}</span>
          <span className={`${styles.deadline} ${daysLeft <= 10 ? styles.urgent : ""}`}>{daysLeft} days left</span>
        </div>
        <div className={styles.body}>
          <h3 id={`${cause.slug}-title`}>{cause.title}</h3>
          <p className={styles.story}>{cause.story}</p>
          <div className={styles.raised}>
            <strong aria-label={`₹${format(cause.raised)}`}>
              {`₹${format(cause.raised)}`}
            </strong>
            <span>raised of ₹{format(cause.goal)}</span>
          </div>
          <div className={styles.track} role="progressbar" aria-label={`${cause.title} funding`}
            aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, percent)} aria-valuetext={`${percent}% funded`}>
            <div className={styles.fill} style={{ width: `${Math.min(100, Math.max(0, percent))}%` }} />
          </div>
          <div className={styles.meta}>
            <span><Users size={14} aria-hidden="true" />{format(cause.donors)} donors</span>
            <span><Clock size={14} aria-hidden="true" />{daysLeft} days left</span>
            <strong>{percent}% funded</strong>
          </div>
          <div className={styles.chips} role="group" aria-label={`Donation amount for ${cause.title}`}>
            {cause.amounts.map((preset, chipIndex) => (
              <button type="button" key={preset} aria-pressed={selection === chipIndex} onClick={() => setSelection(chipIndex)}>₹{format(preset)}</button>
            ))}
            <button type="button" aria-pressed={selection === "other"} aria-expanded={selection === "other"}
              aria-controls={`${cause.slug}-amount`} onClick={() => setSelection("other")}>Other</button>
          </div>
          {selection === "other" && <input id={`${cause.slug}-amount`} className={styles.customAmount}
            type="number" inputMode="numeric" min="1" step="1" placeholder="₹" autoFocus
            aria-label={`Other donation amount in rupees for ${cause.title}`} aria-invalid={!validAmount}
            value={customAmount} onChange={(event) => setCustomAmount(event.target.value)} />}
          <div className={styles.impact} aria-live="polite">
              <p>
                {cause.impact[impactIndex]}
              </p>
          </div>
          <Link className={styles.donate} href={validAmount ? `/donate?cause=${encodeURIComponent(cause.slug)}&amount=${amount}` : "#"}
            aria-disabled={!validAmount} onClick={(event) => { if (!validAmount) event.preventDefault(); }}>
            <Heart size={18} aria-hidden="true" />
            <span className={styles.ctaLabel}>
                <span>
                  Donate ₹{validAmount ? format(amount) : "…"}
                </span>
            </span>
          </Link>
          <p className={styles.caption}>Secure payment · Receipt sent by email</p>
        </div>
      </article>
    </div>
  );
}
