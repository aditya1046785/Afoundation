"use client";

import type { OverviewData } from "@/src/types/admin-overview";
import { OverviewFooter, OverviewHeader, OverviewToolbar } from "./OverviewHeaderAndToolbar";
import { OverviewMetricsSection } from "./OverviewMetricsSection";
import { OverviewDonationChart } from "./OverviewDonationChart";
import { OverviewDonationSources, OverviewNeedsAttention } from "./OverviewAttentionAndSources";
import { OverviewCommunityGrowth } from "./OverviewCommunityGrowth";
import { OverviewCampaignsPanel, OverviewEventsPanel } from "./OverviewCampaignsAndEvents";
import {
  OverviewRecentDonationsPanel,
  OverviewRecentMembersPanel,
  OverviewSupportingMetrics,
} from "./OverviewActivityAndSupporting";
import styles from "./OverviewLayout.module.css";

/** Interactive admin overview composing KPI cards, UTC charts, queues and activity lists. */
export function AdminOverview({ data: d }: { data: OverviewData }) {
  return (
    <div className={styles.dashboard}>
      <OverviewHeader name={d.name} />
      <OverviewToolbar updatedAt={d.updatedAt} days={d.days} />
      <OverviewMetricsSection data={d} />
      <div className={styles.mainGrid}>
        <OverviewDonationChart
          series={d.series}
          days={d.days}
          periodDonations={d.periodDonations}
          donationCount={d.donationCount}
        />
        <OverviewNeedsAttention pending={d.pending} unread={d.unread} partners={d.partners} />
      </div>
      <div className={styles.twoColumns}>
        <OverviewCommunityGrowth series={d.series} newMembers={d.newMembers} />
        <OverviewDonationSources
          sources={d.sources}
          periodDonations={d.periodDonations}
          donationCount={d.donationCount}
          days={d.days}
        />
      </div>
      <div className={styles.mainGrid}>
        <OverviewCampaignsPanel campaigns={d.campaigns} />
        <OverviewEventsPanel events={d.events} />
      </div>
      <div className={styles.twoColumns}>
        <OverviewRecentDonationsPanel recentDonations={d.recentDonations} />
        <OverviewRecentMembersPanel recentMembers={d.recentMembers} />
      </div>
      <OverviewSupportingMetrics
        totalDonations={d.totalDonations}
        certificates={d.certificates}
        autopay={d.autopay}
        referrals={d.referrals}
        days={d.days}
      />
      <OverviewFooter />
    </div>
  );
}
