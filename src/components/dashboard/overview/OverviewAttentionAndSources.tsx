import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Handshake, MessageSquare, Users } from "lucide-react";
import { formatCount, money, SOURCE_COLORS } from "./overview-formatters";
import { OverviewHeading } from "./OverviewShared";
import panelStyles from "./OverviewPanel.module.css";
import styles from "./OverviewAttentionSources.module.css";

/** Actionable workspace queue counts for approvals, messages and partner requests. */
export function OverviewNeedsAttention({
  pending,
  unread,
  partners,
}: {
  pending: number;
  unread: number;
  partners: number | null;
}) {
  const attention = [
    { label: "Member approvals", count: pending, href: "/admin/requests", Icon: Users, description: "Review new membership requests" },
    { label: "Unread messages", count: unread, href: "/admin/messages", Icon: MessageSquare, description: "Respond to your community" },
    ...(partners === null
      ? []
      : [{ label: "Partner applications", count: partners, href: "/admin/requests/companies", Icon: Handshake, description: "Review partnership requests" }]),
  ];
  const attentionCount = attention.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className={`${panelStyles.panel} ${styles.attention}`}>
      <OverviewHeading eyebrow="YOUR NEXT STEPS" title="Needs attention" />
      <div className={styles.attentionTotal}>
        <strong>{formatCount(attentionCount)}</strong>
        <span>items across your workspace</span>
      </div>
      <div className={styles.attentionList}>
        {attention.map(({ label, count, href, Icon, description }) => (
          <Link href={href} key={label}>
            <span className={styles.smallIcon}><Icon size={18} /></span>
            <span><b>{label}</b><small>{description}</small></span>
            <span className={count ? styles.count : styles.zero}>{count || <CheckCircle2 size={16} />}</span>
            <ArrowUpRight size={15} />
          </Link>
        ))}
      </div>
      <p className={styles.note}>
        {attentionCount ? "A few small actions can make a meaningful difference." : "All clear. Thank you for keeping things moving."}
      </p>
    </section>
  );
}

/** Donut chart and legend of completed INR donation sources. */
export function OverviewDonationSources({
  sources,
  periodDonations,
  donationCount,
  days,
}: {
  sources: { label: string; value: number }[];
  periodDonations: number;
  donationCount: number;
  days: number;
}) {
  let cumulative = 0;
  const gradient = sources
    .map((source, i) => {
      const from = cumulative;
      cumulative += periodDonations > 0 ? (source.value / periodDonations) * 100 : 0;
      return `${SOURCE_COLORS[i]} ${from}% ${cumulative}%`;
    })
    .join(", ");

  return (
    <section className={panelStyles.panel}>
      <OverviewHeading eyebrow="EVERY CONTRIBUTION COUNTS" title="Where support comes from" />
      <div className={styles.sourceLayout}>
        <div
          className={styles.donut}
          style={{ background: periodDonations ? `conic-gradient(${gradient})` : "#e9ede7" }}
          role="img"
          aria-label="Donation source breakdown, with values listed alongside"
        >
          <div><strong>{formatCount(donationCount)}</strong><span>donations</span></div>
        </div>
        <div className={styles.sources}>
          {sources.map((source, i) => (
            <div key={source.label}>
              <span>
                <i style={{ background: SOURCE_COLORS[i] }} />
                {source.label}
                <small>{periodDonations ? ((source.value / periodDonations) * 100).toFixed(1) : 0}%</small>
              </span>
              <strong>{money(source.value)}</strong>
            </div>
          ))}
        </div>
      </div>
      <p className={panelStyles.chartHint}>Share of completed INR donations · last {days} days</p>
    </section>
  );
}
