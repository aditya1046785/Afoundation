"use client";

import { useState } from "react";
import type { OverviewPoint } from "@/src/types/admin-overview";
import { compact, money } from "./overview-formatters";
import { OverviewEmpty, OverviewHeading } from "./OverviewShared";
import panelStyles from "./OverviewPanel.module.css";
import styles from "./OverviewCharts.module.css";

function DonationChartPoints({
  series,
  maxDonation,
  selected,
  onSelect,
}: {
  series: OverviewPoint[];
  maxDonation: number;
  selected: number | null;
  onSelect: (index: number | null) => void;
}) {
  return series.map((point, i) => {
    const x = 40 + (i / (series.length - 1)) * 680;
    return (
      <g key={point.label}>
        <circle cx={x} cy={180 - (point.donations / maxDonation) * 150} r={selected === i ? 5 : 0} fill="#21684f" />
        <rect
          x={x - 11}
          y="15"
          width="22"
          height="175"
          fill="transparent"
          tabIndex={0}
          role="button"
          aria-label={`${point.label}: ${money(point.donations)}`}
          onFocus={() => onSelect(i)}
          onBlur={() => onSelect(null)}
          onMouseEnter={() => onSelect(i)}
          onMouseLeave={() => onSelect(null)}
          onClick={() => onSelect(i)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onSelect(i);
            }
          }}
        >
          <title>{`${point.label}: ${money(point.donations)}`}</title>
        </rect>
      </g>
    );
  });
}

function DonationChartSvg({
  series,
  days,
  selected,
  onSelect,
}: {
  series: OverviewPoint[];
  days: number;
  selected: number | null;
  onSelect: (index: number | null) => void;
}) {
  const maxDonation = Math.max(...series.map((p) => p.donations), 1);
  const coords = series.map(
    (p, i) => `${40 + (i / Math.max(series.length - 1, 1)) * 680},${180 - (p.donations / maxDonation) * 150}`,
  );
  const axisIndices = [0, Math.floor(series.length / 2), series.length - 1];

  return (
    <div className={styles.chart}>
      <svg viewBox="0 0 740 215" role="img" aria-label={`Donation trend over the last ${days} days. Detailed values available below.`}>
        <defs>
          <linearGradient id="donation-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#27785b" stopOpacity=".22" />
            <stop offset="100%" stopColor="#27785b" stopOpacity=".01" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1="40" x2="720" y1={180 - f * 150} y2={180 - f * 150} stroke="#e7ece6" strokeDasharray="4 5" />
            <text x="0" y={184 - f * 150} fill="#748077" fontSize="10">{compact(maxDonation * f)}</text>
          </g>
        ))}
        <path d={`M40,180 L${coords.join(" L")} L720,180 Z`} fill="url(#donation-fill)" />
        <polyline points={coords.join(" ")} fill="none" stroke="#21684f" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <DonationChartPoints series={series} maxDonation={maxDonation} selected={selected} onSelect={onSelect} />
        {axisIndices.map((i, index) => (
          <text key={i} x={40 + (i / (series.length - 1)) * 680} y="209" textAnchor={index === 0 ? "start" : index === 2 ? "end" : "middle"} fill="#748077" fontSize="11">
            {series[i].label.split(" – ")[0]}
          </text>
        ))}
      </svg>
    </div>
  );
}

function ChartDataDetails({ series, days }: { series: OverviewPoint[]; days: number }) {
  return (
    <details className={styles.details}>
      <summary>View chart data</summary>
      <div className={styles.tableWrap}>
        <table>
          <caption>Donations and registrations · last {days} days · UTC</caption>
          <thead><tr><th>Period</th><th>Received</th><th>Approved*</th><th>Pending*</th></tr></thead>
          <tbody>
            {series.map((p) => (
              <tr key={p.label}>
                <th>{p.label}</th><td>{money(p.donations)}</td><td>{p.approved}</td><td>{p.pending}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>*Current approval status of members registered in each period.</p>
    </details>
  );
}

/** Interactive SVG donation trend chart and UTC bucket data table. */
export function OverviewDonationChart({
  series,
  days,
  periodDonations,
  donationCount,
}: {
  series: OverviewPoint[];
  days: number;
  periodDonations: number;
  donationCount: number;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const active = selected === null ? null : series[Math.min(selected, series.length - 1)];

  return (
    <section className={panelStyles.panel}>
      <OverviewHeading eyebrow="FUNDRAISING PULSE" title="Generosity over time" href="/admin/donations" />
      <div className={styles.chartSummary}>
        <strong>{money(active?.donations ?? periodDonations)}</strong>
        <span>{active?.label ?? `Completed donations · last ${days} days`}</span>
      </div>
      {donationCount ? (
        <>
          <DonationChartSvg series={series} days={days} selected={selected} onSelect={setSelected} />
          <p className={panelStyles.chartHint}>Tap or focus a point to explore · INR · UTC date buckets</p>
        </>
      ) : (
        <OverviewEmpty>No completed donations in this period. Your fundraising trend will appear here.</OverviewEmpty>
      )}
      <ChartDataDetails series={series} days={days} />
    </section>
  );
}
