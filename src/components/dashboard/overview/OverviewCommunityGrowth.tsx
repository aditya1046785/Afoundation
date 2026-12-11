import type { OverviewPoint } from "@/src/types/admin-overview";
import { SOURCE_COLORS } from "./overview-formatters";
import { OverviewEmpty, OverviewHeading } from "./OverviewShared";
import panelStyles from "./OverviewPanel.module.css";
import styles from "./OverviewCharts.module.css";

/** Stacked bar chart showing approved vs pending registrations over UTC buckets. */
export function OverviewCommunityGrowth({
  series,
  newMembers,
}: {
  series: OverviewPoint[];
  newMembers: number;
}) {
  const maxMembers = Math.max(...series.map((p) => p.approved + p.pending), 1);

  return (
    <section className={panelStyles.panel}>
      <OverviewHeading eyebrow="PEOPLE MAKE IT POSSIBLE" title="Community growth" href="/admin/members" />
      <div className={styles.legend}>
        <span><i style={{ background: SOURCE_COLORS[0] }} /> Approved</span>
        <span><i style={{ background: "#d8b870" }} /> Pending</span>
      </div>
      {newMembers ? (
        <>
          <div
            className={styles.bars}
            role="img"
            aria-label={`${newMembers} new registrations. Current approval status shown by period; exact counts are in View chart data above.`}
          >
            {series.map((p) => (
              <div key={p.label} className={styles.barColumn} tabIndex={0} aria-label={`${p.label}: ${p.approved} approved, ${p.pending} pending`}>
                <div style={{ height: `${(p.pending / maxMembers) * 100}%`, background: "#d8b870" }} />
                <div style={{ height: `${(p.approved / maxMembers) * 100}%`, background: SOURCE_COLORS[0] }} />
                <span className={styles.barTooltip}>
                  {p.label}<br />{p.approved} approved · {p.pending} pending
                </span>
              </div>
            ))}
          </div>
          <div className={styles.axis}>
            <span>{series[0].label.split(" – ")[0]}</span>
            <span>{series[series.length - 1].label.split(" – ")[0]}</span>
          </div>
          <p className={panelStyles.chartHint}>Registrations by date · approval status as of today · UTC</p>
        </>
      ) : (
        <OverviewEmpty>No new registrations in this period.</OverviewEmpty>
      )}
    </section>
  );
}
