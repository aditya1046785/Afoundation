import Link from "next/link";
import { ArrowUpRight, Award, Heart, Link2, Repeat2 } from "lucide-react";
import type { OverviewRecentDonation, OverviewRecentMember } from "@/src/types/admin-overview";
import { formatCount, formatIstDate, money } from "./overview-formatters";
import { OverviewEmpty, OverviewHeading } from "./OverviewShared";
import panelStyles from "./OverviewPanel.module.css";
import styles from "./OverviewActivitySupporting.module.css";

/** Recent completed INR donations list. */
export function OverviewRecentDonationsPanel({ recentDonations }: { recentDonations: OverviewRecentDonation[] }) {
  return (
    <section className={panelStyles.panel}>
      <OverviewHeading eyebrow="LATEST CONTRIBUTIONS" title="Recent donations" href="/admin/donations" />
      <div className={styles.activity}>
        {recentDonations.length ? recentDonations.map((item) => (
          <div key={item.id} className={styles.activityRow}>
            <span className={styles.avatar}><Heart size={16} /></span>
            <span className={styles.activityName}>
              <b>{item.donorName}</b>
              <small>{item.paidAt ? formatIstDate(item.paidAt) : "Payment date unavailable"}</small>
            </span>
            <strong className={styles.donationAmount}>{money(item.amount)}</strong>
          </div>
        )) : <OverviewEmpty>No completed donations yet.</OverviewEmpty>}
      </div>
    </section>
  );
}

/** Recent member registrations list with approval badges. */
export function OverviewRecentMembersPanel({ recentMembers }: { recentMembers: OverviewRecentMember[] }) {
  return (
    <section className={panelStyles.panel}>
      <OverviewHeading eyebrow="A GROWING COMMUNITY" title="Recent members" href="/admin/members" />
      <div className={styles.activity}>
        {recentMembers.length ? recentMembers.map((item) => (
          <div key={item.id} className={styles.activityRow}>
            <span className={styles.avatar}>{item.name.slice(0, 1).toUpperCase()}</span>
            <span className={styles.activityName}>
              <b>{item.name}</b>
              <small>{item.memberId}</small>
            </span>
            <span className={item.approved ? styles.approvedBadge : styles.pendingBadge}>
              {item.approved ? "Approved" : "Pending"}
            </span>
          </div>
        )) : <OverviewEmpty>No members yet.</OverviewEmpty>}
      </div>
    </section>
  );
}

/** Bottom supporting workspace insights strip. */
export function OverviewSupportingMetrics({
  totalDonations,
  certificates,
  autopay,
  referrals,
  days,
}: {
  totalDonations: number;
  certificates: number;
  autopay: number;
  referrals: number;
  days: number;
}) {
  const cards = [
    { title: "Lifetime donations", value: money(totalDonations), detail: "Completed INR payments", href: "/admin/donations", Icon: Heart },
    { title: "Certificates issued", value: formatCount(certificates), detail: "All time", href: "/admin/certificates", Icon: Award },
    { title: "Active autopay", value: formatCount(autopay), detail: "Current subscriptions", href: null, Icon: Repeat2 },
    { title: "Referral contributions", value: money(referrals), detail: `Last ${days} days · INR`, href: "/admin/referrals", Icon: Link2 },
  ];

  return (
    <section className={styles.supporting} aria-label="More workspace insights">
      {cards.map(({ title, value, detail, href, Icon }) => {
        const content = (
          <>
            <Icon size={19} />
            <span><small>{title}</small><strong>{value}</strong><small>{detail}</small></span>
            {href && <ArrowUpRight size={15} />}
          </>
        );
        return href ? <Link key={title} href={href}>{content}</Link> : <div key={title}>{content}</div>;
      })}
    </section>
  );
}
