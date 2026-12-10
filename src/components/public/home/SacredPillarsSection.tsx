import Link from "next/link";
import { CrowdfundingCard } from "./CrowdfundingCard";
import { crowdfundingCauses } from "./crowdfundingData";
import styles from "./SacredPillarsSection.module.css";

export function SacredPillarsSection() {
  // This server component runs per request on the dynamically rendered homepage.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const totalRaised = crowdfundingCauses.reduce((sum, cause) => sum + cause.raised, 0);
  const totalDonors = crowdfundingCauses.reduce((sum, cause) => sum + cause.donors, 0);

  return (
    <section data-home-section="causes" aria-labelledby="sacred-pillars-heading" className={styles.section}>
      <div className="max-w-7xl mx-auto px-6">
        <header className={styles.header}>
          <p className={styles.eyebrow}>Foundation Charters</p>
          <h2 id="sacred-pillars-heading">The Three Sacred Pillars of Nirashray</h2>
          <p className={styles.subtitle}>
            Every rupee entrusted to us is earmarked to tangible, verifiable
            field initiatives that fuse modern socio-economic upliftment with
            timeworn spiritual heritage.
          </p>
        </header>
        <div className={styles.grid}>
          {crowdfundingCauses.map((cause, index) => (
            <CrowdfundingCard key={cause.slug} cause={cause} index={index}
              daysLeft={Math.max(0, Math.ceil((Date.parse(cause.endDate) - now) / 86400000))} />
          ))}
        </div>
        <div className={styles.bottomBar}>
          <div className={styles.totals}>
            <span><strong>₹{totalRaised.toLocaleString("en-IN")}</strong> total raised</span>
            <span>{totalDonors.toLocaleString("en-IN")} total donors</span>
          </div>
          <Link className={styles.generalDonate} href="/donate">Give where it&apos;s needed most →</Link>
        </div>
      </div>
    </section>
  );
}
