"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import styles from "./PartnersSection.module.css";

const PartnerApplicationForm = dynamic(
  () => import("./PartnerApplicationForm").then((module) => module.PartnerApplicationForm),
  {
    ssr: false,
    loading: () => <button type="button" className={styles.cta} disabled aria-busy="true">Opening partnership form…</button>,
  },
);

export function PartnerApplicationButton() {
  const [requested, setRequested] = useState(false);
  if (requested) return <PartnerApplicationForm initiallyOpen />;
  return (
    <button type="button" className={styles.cta} onClick={() => setRequested(true)} aria-haspopup="dialog">
      Become a Partner <ArrowRight size={17} aria-hidden="true" />
    </button>
  );
}
