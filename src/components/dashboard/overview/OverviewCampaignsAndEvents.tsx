import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Users } from "lucide-react";
import type { OverviewCampaign, OverviewEvent } from "@/src/types/admin-overview";
import { formatCount, money } from "./overview-formatters";
import { OverviewEmpty, OverviewHeading } from "./OverviewShared";
import panelStyles from "./OverviewPanel.module.css";
import styles from "./OverviewCampaignsEvents.module.css";

function CampaignCard({ campaign: c }: { campaign: OverviewCampaign }) {
  const percent = c.target > 0 ? (c.raised / c.target) * 100 : 0;
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <Link href={`/admin/crowdfunding/${c.id}/edit`} className={styles.campaign}>
      <div><span className={styles.category}>{c.category}</span><h3>{c.title}</h3></div>
      <div className={styles.progressLabels}>
        <strong>{money(c.raised)} <span>raised</span></strong>
        <b>{c.target > 0 ? `${Math.round(percent)}%` : "No target"}</b>
      </div>
      <div className={styles.progress} role="progressbar" aria-label={c.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={clamped}>
        <div style={{ width: `${clamped}%` }} />
      </div>
      <p>{c.target > 0 ? `${money(Math.max(0, c.target - c.raised))} to go · ${money(c.target)} target` : "A fundraising target has not been set"}</p>
    </Link>
  );
}

/** Active crowdfunding campaigns progress grid. */
export function OverviewCampaignsPanel({ campaigns }: { campaigns: OverviewCampaign[] }) {
  return (
    <section className={panelStyles.panel}>
      <OverviewHeading eyebrow="TURNING INTENT INTO IMPACT" title="Campaign progress" href="/admin/crowdfunding" />
      <div className={styles.campaigns}>
        {campaigns.length ? campaigns.map((c) => <CampaignCard key={c.id} campaign={c} />) : <OverviewEmpty>No active campaigns yet.</OverviewEmpty>}
      </div>
      <p className={panelStyles.chartHint}>
        Latest active campaigns · stored campaign totals, separate from donation reporting
      </p>
    </section>
  );
}

/** Upcoming published events list with registration counts. */
export function OverviewEventsPanel({ events }: { events: OverviewEvent[] }) {
  return (
    <section className={panelStyles.panel}>
      <OverviewHeading eyebrow="ON THE HORIZON" title="Upcoming events" href="/admin/events" />
      <div className={styles.events}>
        {events.length ? events.map((e) => (
          <Link href={`/admin/events/${e.id}`} key={e.id}>
            <span className={styles.dateBadge}>
              <b>{new Date(e.date).toLocaleDateString("en-GB", { day: "2-digit", timeZone: "Asia/Kolkata" })}</b>
              {new Date(e.date).toLocaleDateString("en-GB", { month: "short", timeZone: "Asia/Kolkata" })}
            </span>
            <span>
              <h3>{e.title}</h3>
              <p>{e.venue}</p>
              <small><Users size={12} /> {formatCount(e.registrations)} registered</small>
            </span>
            <ArrowUpRight size={16} />
          </Link>
        )) : <OverviewEmpty>No upcoming published events.</OverviewEmpty>}
      </div>
      <Link className={styles.textLink} href="/admin/events/new">
        <CalendarDays size={15} /> Create an event <ArrowRight size={15} />
      </Link>
    </section>
  );
}
