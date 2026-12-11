import Link from "next/link";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Clock3, Heart, Sprout, Users } from "lucide-react";
import type { OverviewData } from "@/src/types/admin-overview";
import { formatCount, money } from "./overview-formatters";
import styles from "./OverviewMetrics.module.css";

function OverviewChange({ current, previous }: { current: number; previous: number }) {
  if (!previous) {
    return (
      <span className={styles.muted}>
        {current ? "No previous-period baseline" : "No change from previous period"}
      </span>
    );
  }
  const percent = ((current - previous) / previous) * 100;
  return (
    <span className={percent >= 0 ? styles.positive : styles.muted}>
      {percent >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownLeft size={13} />}{" "}
      {Math.abs(percent).toFixed(1)}% <span className={styles.muted}>vs previous period</span>
    </span>
  );
}

/** Top four KPI summary cards for donations, members, registrations and approvals. */
export function OverviewMetricsSection({ data: d }: { data: OverviewData }) {
  return (
    <section className={styles.metrics} aria-label="Key metrics">
      <div className={`${styles.metric} ${styles.featured}`}>
        <div className={styles.metricLabel}>Donations received <Heart size={18} /></div>
        <strong>{money(d.periodDonations)}</strong>
        <OverviewChange current={d.periodDonations} previous={d.previousDonations} />
        <p>{formatCount(d.donationCount)} completed payments · last {d.days} days</p>
      </div>
      <Link href="/admin/members" className={styles.metric}>
        <div className={styles.metricLabel}>Approved members <Users size={18} /></div>
        <strong>{formatCount(d.approved)}</strong>
        <span className={styles.positive}>All approved memberships</span>
        <p>Current total · all membership types</p>
      </Link>
      <div className={styles.metric}>
        <div className={styles.metricLabel}>New registrations <Sprout size={18} /></div>
        <strong>{formatCount(d.newMembers)}</strong>
        <OverviewChange current={d.newMembers} previous={d.previousMembers} />
        <p>Registered in the last {d.days} days</p>
      </div>
      <Link href="/admin/requests" className={styles.metric}>
        <div className={styles.metricLabel}>Pending approvals <Clock3 size={18} /></div>
        <strong>{formatCount(d.pending)}</strong>
        <span className={d.pending ? styles.amber : styles.positive}>
          {d.pending ? "Ready for your review" : "You’re all caught up"}
        </span>
        <p>Current queue <ArrowRight size={13} /></p>
      </Link>
    </section>
  );
}
