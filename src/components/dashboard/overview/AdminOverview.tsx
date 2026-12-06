"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRight,
  Users,
  Heart,
  Clock3,
  Sprout,
  Award,
  Repeat2,
  Link2,
  CheckCircle2,
  CalendarDays,
  Plus,
  MessageSquare,
  Handshake,
} from "lucide-react";
import styles from "./Overview.module.css";

interface Point {
  label: string;
  donations: number;
  approved: number;
  pending: number;
}
interface OverviewData {
  days: number;
  name: string;
  updatedAt: string;
  approved: number;
  pending: number;
  totalDonations: number;
  certificates: number;
  unread: number;
  partners: number | null;
  periodDonations: number;
  donationCount: number;
  previousDonations: number;
  newMembers: number;
  previousMembers: number;
  series: Point[];
  sources: { label: string; value: number }[];
  campaigns: {
    id: string;
    title: string;
    raised: number;
    target: number;
    category: string;
  }[];
  events: {
    id: string;
    title: string;
    date: string;
    venue: string;
    registrations: number;
  }[];
  recentMembers: {
    id: string;
    name: string;
    memberId: string;
    approved: boolean;
  }[];
  recentDonations: {
    id: string;
    donorName: string;
    amount: number;
    paidAt: string | null;
  }[];
  autopay: number;
  referrals: number;
}
const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
const number = (value: number) => value.toLocaleString("en-IN");
const compact = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
const date = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  });
const colors = ["#165c47", "#c69743", "#87aea0"];
function Change({ current, previous }: { current: number; previous: number }) {
  if (!previous)
    return (
      <span className={styles.muted}>
        {current
          ? "No previous-period baseline"
          : "No change from previous period"}
      </span>
    );
  const percent = ((current - previous) / previous) * 100;
  return (
    <span className={percent >= 0 ? styles.positive : styles.muted}>
      {percent >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownLeft size={13} />}{" "}
      {Math.abs(percent).toFixed(1)}%{" "}
      <span className={styles.muted}>vs previous period</span>
    </span>
  );
}
function Heading({
  eyebrow,
  title,
  href,
}: {
  eyebrow: string;
  title: string;
  href?: string;
}) {
  return (
    <div className={styles.panelHeading}>
      <div>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {href && (
        <Link
          className={styles.iconLink}
          href={href}
          aria-label={`View all ${title.toLowerCase()}`}
        >
          <ArrowUpRight size={19} />
        </Link>
      )}
    </div>
  );
}
function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.empty}>
      <Sprout size={23} />
      <p>{children}</p>
    </div>
  );
}

export function AdminOverview({ data: d }: { data: OverviewData }) {
  const [selected, setSelected] = useState<number | null>(null);
  const active =
    selected === null
      ? null
      : d.series[Math.min(selected, d.series.length - 1)];
  const maxDonation = Math.max(...d.series.map((p) => p.donations), 1);
  const maxMembers = Math.max(
    ...d.series.map((p) => p.approved + p.pending),
    1,
  );
  const coords = d.series.map(
    (p, i) =>
      `${40 + (i / Math.max(d.series.length - 1, 1)) * 680},${180 - (p.donations / maxDonation) * 150}`,
  );
  const attention = [
    {
      label: "Member approvals",
      count: d.pending,
      href: "/admin/requests",
      Icon: Users,
      description: "Review new membership requests",
    },
    {
      label: "Unread messages",
      count: d.unread,
      href: "/admin/messages",
      Icon: MessageSquare,
      description: "Respond to your community",
    },
    ...(d.partners === null
      ? []
      : [
          {
            label: "Partner applications",
            count: d.partners,
            href: "/admin/requests/companies",
            Icon: Handshake,
            description: "Review partnership requests",
          },
        ]),
  ];
  const attentionCount = attention.reduce((sum, item) => sum + item.count, 0);
  let cumulative = 0;
  const gradient = d.sources
    .map((source, i) => {
      const from = cumulative;
      cumulative +=
        d.periodDonations > 0 ? (source.value / d.periodDonations) * 100 : 0;
      return `${colors[i]} ${from}% ${cumulative}%`;
    })
    .join(", ");
  return (
    <div className={styles.dashboard}>
      <header className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>NIRASHRAY FOUNDATION / OVERVIEW</p>
          <h1>
            A little clarity.
            <br className={styles.mobileBreak} /> A bigger impact.
          </h1>
          <p className={styles.subtitle}>
            Welcome back, {d.name}. Here’s how your community is growing.
          </p>
        </div>
        <Link href="/admin/donations" className={styles.primaryButton}>
          <Plus size={16} /> Manage donations
        </Link>
      </header>
      <div className={styles.toolbar}>
        <div className={styles.updated}>
          <span /> Updated{" "}
          {new Date(d.updatedAt).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Asia/Kolkata",
          })}{" "}
          IST <span className={styles.desktopOnly}>· {date(d.updatedAt)}</span>
        </div>
        <nav aria-label="Dashboard reporting period" className={styles.range}>
          {[30, 90, 365].map((days) => (
            <Link
              key={days}
              href={`/admin?range=${days}`}
              scroll={false}
              aria-current={d.days === days ? "page" : undefined}
              className={d.days === days ? styles.selectedRange : ""}
            >
              {days === 365 ? "1 year" : `${days} days`}
            </Link>
          ))}
        </nav>
      </div>
      <section className={styles.metrics} aria-label="Key metrics">
        <div className={`${styles.metric} ${styles.featured}`}>
          <div className={styles.metricLabel}>
            Donations received <Heart size={18} />
          </div>
          <strong>{money(d.periodDonations)}</strong>
          <Change current={d.periodDonations} previous={d.previousDonations} />
          <p>
            {number(d.donationCount)} completed payments · last {d.days} days
          </p>
        </div>
        <Link href="/admin/members" className={styles.metric}>
          <div className={styles.metricLabel}>
            Approved members <Users size={18} />
          </div>
          <strong>{number(d.approved)}</strong>
          <span className={styles.positive}>All approved memberships</span>
          <p>Current total · all membership types</p>
        </Link>
        <div className={styles.metric}>
          <div className={styles.metricLabel}>
            New registrations <Sprout size={18} />
          </div>
          <strong>{number(d.newMembers)}</strong>
          <Change current={d.newMembers} previous={d.previousMembers} />
          <p>Registered in the last {d.days} days</p>
        </div>
        <Link href="/admin/requests" className={styles.metric}>
          <div className={styles.metricLabel}>
            Pending approvals <Clock3 size={18} />
          </div>
          <strong>{number(d.pending)}</strong>
          <span className={d.pending ? styles.amber : styles.positive}>
            {d.pending ? "Ready for your review" : "You’re all caught up"}
          </span>
          <p>
            Current queue <ArrowRight size={13} />
          </p>
        </Link>
      </section>
      <div className={styles.mainGrid}>
        <section className={styles.panel}>
          <Heading
            eyebrow="FUNDRAISING PULSE"
            title="Generosity over time"
            href="/admin/donations"
          />
          <div className={styles.chartSummary}>
            <strong>{money(active?.donations ?? d.periodDonations)}</strong>
            <span>
              {active?.label ?? `Completed donations · last ${d.days} days`}
            </span>
          </div>
          {d.donationCount ? (
            <>
              <div className={styles.chart}>
                <svg
                  viewBox="0 0 740 215"
                  role="img"
                  aria-label={`Donation trend over the last ${d.days} days. Detailed values available below.`}
                >
                  <defs>
                    <linearGradient
                      id="donation-fill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#27785b" stopOpacity=".22" />
                      <stop
                        offset="100%"
                        stopColor="#27785b"
                        stopOpacity=".01"
                      />
                    </linearGradient>
                  </defs>
                  {[0, 0.5, 1].map((f) => (
                    <g key={f}>
                      <line
                        x1="40"
                        x2="720"
                        y1={180 - f * 150}
                        y2={180 - f * 150}
                        stroke="#e7ece6"
                        strokeDasharray="4 5"
                      />
                      <text
                        x="0"
                        y={184 - f * 150}
                        fill="#748077"
                        fontSize="10"
                      >
                        {compact(maxDonation * f)}
                      </text>
                    </g>
                  ))}
                  <path
                    d={`M40,180 L${coords.join(" L")} L720,180 Z`}
                    fill="url(#donation-fill)"
                  />
                  <polyline
                    points={coords.join(" ")}
                    fill="none"
                    stroke="#21684f"
                    strokeWidth="3"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  {d.series.map((point, i) => {
                    const x = 40 + (i / (d.series.length - 1)) * 680;
                    return (
                      <g key={point.label}>
                        <circle
                          cx={x}
                          cy={180 - (point.donations / maxDonation) * 150}
                          r={selected === i ? 5 : 0}
                          fill="#21684f"
                        />
                        <rect
                          x={x - 11}
                          y="15"
                          width="22"
                          height="175"
                          fill="transparent"
                          tabIndex={0}
                          role="button"
                          aria-label={`${point.label}: ${money(point.donations)}`}
                          onFocus={() => setSelected(i)}
                          onBlur={() => setSelected(null)}
                          onMouseEnter={() => setSelected(i)}
                          onMouseLeave={() => setSelected(null)}
                          onClick={() => setSelected(i)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              setSelected(i);
                            }
                          }}
                        >
                          <title>{`${point.label}: ${money(point.donations)}`}</title>
                        </rect>
                      </g>
                    );
                  })}
                  {[
                    0,
                    Math.floor(d.series.length / 2),
                    d.series.length - 1,
                  ].map((i, index) => (
                    <text
                      key={i}
                      x={40 + (i / (d.series.length - 1)) * 680}
                      y="209"
                      textAnchor={
                        index === 0 ? "start" : index === 2 ? "end" : "middle"
                      }
                      fill="#748077"
                      fontSize="11"
                    >
                      {d.series[i].label.split(" – ")[0]}
                    </text>
                  ))}
                </svg>
              </div>
              <p className={styles.chartHint}>
                Tap or focus a point to explore · INR · UTC date buckets
              </p>
            </>
          ) : (
            <Empty>
              No completed donations in this period. Your fundraising trend will
              appear here.
            </Empty>
          )}
          <details className={styles.details}>
            <summary>View chart data</summary>
            <div className={styles.tableWrap}>
              <table>
                <caption>
                  Donations and registrations · last {d.days} days · UTC
                </caption>
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Received</th>
                    <th>Approved*</th>
                    <th>Pending*</th>
                  </tr>
                </thead>
                <tbody>
                  {d.series.map((p) => (
                    <tr key={p.label}>
                      <th>{p.label}</th>
                      <td>{money(p.donations)}</td>
                      <td>{p.approved}</td>
                      <td>{p.pending}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              *Current approval status of members registered in each period.
            </p>
          </details>
        </section>
        <section className={`${styles.panel} ${styles.attention}`}>
          <Heading eyebrow="YOUR NEXT STEPS" title="Needs attention" />
          <div className={styles.attentionTotal}>
            <strong>{number(attentionCount)}</strong>
            <span>items across your workspace</span>
          </div>
          <div className={styles.attentionList}>
            {attention.map(({ label, count, href, Icon, description }) => (
              <Link href={href} key={label}>
                <span className={styles.smallIcon}>
                  <Icon size={18} />
                </span>
                <span>
                  <b>{label}</b>
                  <small>{description}</small>
                </span>
                <span className={count ? styles.count : styles.zero}>
                  {count || <CheckCircle2 size={16} />}
                </span>
                <ArrowUpRight size={15} />
              </Link>
            ))}
          </div>
          <p className={styles.note}>
            {attentionCount
              ? "A few small actions can make a meaningful difference."
              : "All clear. Thank you for keeping things moving."}
          </p>
        </section>
      </div>
      <div className={styles.twoColumns}>
        <section className={styles.panel}>
          <Heading
            eyebrow="PEOPLE MAKE IT POSSIBLE"
            title="Community growth"
            href="/admin/members"
          />
          <div className={styles.legend}>
            <span>
              <i style={{ background: colors[0] }} /> Approved
            </span>
            <span>
              <i style={{ background: "#d8b870" }} /> Pending
            </span>
          </div>
          {d.newMembers ? (
            <>
              <div
                className={styles.bars}
                role="img"
                aria-label={`${d.newMembers} new registrations. Current approval status shown by period; exact counts are in View chart data above.`}
              >
                {d.series.map((p) => (
                  <div
                    key={p.label}
                    className={styles.barColumn}
                    tabIndex={0}
                    aria-label={`${p.label}: ${p.approved} approved, ${p.pending} pending`}
                  >
                    <div
                      style={{
                        height: `${(p.pending / maxMembers) * 100}%`,
                        background: "#d8b870",
                      }}
                    />
                    <div
                      style={{
                        height: `${(p.approved / maxMembers) * 100}%`,
                        background: colors[0],
                      }}
                    />
                    <span className={styles.barTooltip}>
                      {p.label}
                      <br />
                      {p.approved} approved · {p.pending} pending
                    </span>
                  </div>
                ))}
              </div>
              <div className={styles.axis}>
                <span>{d.series[0].label.split(" – ")[0]}</span>
                <span>
                  {d.series[d.series.length - 1].label.split(" – ")[0]}
                </span>
              </div>
              <p className={styles.chartHint}>
                Registrations by date · approval status as of today · UTC
              </p>
            </>
          ) : (
            <Empty>No new registrations in this period.</Empty>
          )}
        </section>
        <section className={styles.panel}>
          <Heading
            eyebrow="EVERY CONTRIBUTION COUNTS"
            title="Where support comes from"
          />
          <div className={styles.sourceLayout}>
            <div
              className={styles.donut}
              style={{
                background: d.periodDonations
                  ? `conic-gradient(${gradient})`
                  : "#e9ede7",
              }}
              role="img"
              aria-label="Donation source breakdown, with values listed alongside"
            >
              <div>
                <strong>{number(d.donationCount)}</strong>
                <span>donations</span>
              </div>
            </div>
            <div className={styles.sources}>
              {d.sources.map((source, i) => (
                <div key={source.label}>
                  <span>
                    <i style={{ background: colors[i] }} />
                    {source.label}
                    <small>
                      {d.periodDonations
                        ? ((source.value / d.periodDonations) * 100).toFixed(1)
                        : 0}
                      %
                    </small>
                  </span>
                  <strong>{money(source.value)}</strong>
                </div>
              ))}
            </div>
          </div>
          <p className={styles.chartHint}>
            Share of completed INR donations · last {d.days} days
          </p>
        </section>
      </div>
      <div className={styles.mainGrid}>
        <section className={styles.panel}>
          <Heading
            eyebrow="TURNING INTENT INTO IMPACT"
            title="Campaign progress"
            href="/admin/crowdfunding"
          />
          <div className={styles.campaigns}>
            {d.campaigns.length ? (
              d.campaigns.map((c) => {
                const percent = c.target > 0 ? (c.raised / c.target) * 100 : 0;
                return (
                  <Link
                    href={`/admin/crowdfunding/${c.id}/edit`}
                    key={c.id}
                    className={styles.campaign}
                  >
                    <div>
                      <span className={styles.category}>{c.category}</span>
                      <h3>{c.title}</h3>
                    </div>
                    <div className={styles.progressLabels}>
                      <strong>
                        {money(c.raised)} <span>raised</span>
                      </strong>
                      <b>
                        {c.target > 0 ? `${Math.round(percent)}%` : "No target"}
                      </b>
                    </div>
                    <div
                      className={styles.progress}
                      role="progressbar"
                      aria-label={c.title}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.max(0, Math.min(100, percent))}
                    >
                      <div
                        style={{
                          width: `${Math.max(0, Math.min(100, percent))}%`,
                        }}
                      />
                    </div>
                    <p>
                      {c.target > 0
                        ? `${money(Math.max(0, c.target - c.raised))} to go · ${money(c.target)} target`
                        : "A fundraising target has not been set"}
                    </p>
                  </Link>
                );
              })
            ) : (
              <Empty>No active campaigns yet.</Empty>
            )}
          </div>
          <p className={styles.chartHint}>
            Latest active campaigns · stored campaign totals, separate from
            donation reporting
          </p>
        </section>
        <section className={styles.panel}>
          <Heading
            eyebrow="ON THE HORIZON"
            title="Upcoming events"
            href="/admin/events"
          />
          <div className={styles.events}>
            {d.events.length ? (
              d.events.map((e) => (
                <Link href={`/admin/events/${e.id}`} key={e.id}>
                  <span className={styles.dateBadge}>
                    <b>
                      {new Date(e.date).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        timeZone: "Asia/Kolkata",
                      })}
                    </b>
                    {new Date(e.date).toLocaleDateString("en-GB", {
                      month: "short",
                      timeZone: "Asia/Kolkata",
                    })}
                  </span>
                  <span>
                    <h3>{e.title}</h3>
                    <p>{e.venue}</p>
                    <small>
                      <Users size={12} /> {number(e.registrations)} registered
                    </small>
                  </span>
                  <ArrowUpRight size={16} />
                </Link>
              ))
            ) : (
              <Empty>No upcoming published events.</Empty>
            )}
          </div>
          <Link className={styles.textLink} href="/admin/events/new">
            <CalendarDays size={15} /> Create an event <ArrowRight size={15} />
          </Link>
        </section>
      </div>
      <div className={styles.twoColumns}>
        <section className={styles.panel}>
          <Heading
            eyebrow="LATEST CONTRIBUTIONS"
            title="Recent donations"
            href="/admin/donations"
          />
          <div className={styles.activity}>
            {d.recentDonations.length ? (
              d.recentDonations.map((item) => (
                <div key={item.id}>
                  <span className={styles.avatar}>
                    <Heart size={16} />
                  </span>
                  <span className={styles.activityName}>
                    <b>{item.donorName}</b>
                    <small>
                      {item.paidAt
                        ? date(item.paidAt)
                        : "Payment date unavailable"}
                    </small>
                  </span>
                  <strong className={styles.donationAmount}>
                    {money(item.amount)}
                  </strong>
                </div>
              ))
            ) : (
              <Empty>No completed donations yet.</Empty>
            )}
          </div>
        </section>
        <section className={styles.panel}>
          <Heading
            eyebrow="A GROWING COMMUNITY"
            title="Recent members"
            href="/admin/members"
          />
          <div className={styles.activity}>
            {d.recentMembers.length ? (
              d.recentMembers.map((item) => (
                <div key={item.id}>
                  <span className={styles.avatar}>
                    {item.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className={styles.activityName}>
                    <b>{item.name}</b>
                    <small>{item.memberId}</small>
                  </span>
                  <span
                    className={
                      item.approved ? styles.approvedBadge : styles.pendingBadge
                    }
                  >
                    {item.approved ? "Approved" : "Pending"}
                  </span>
                </div>
              ))
            ) : (
              <Empty>No members yet.</Empty>
            )}
          </div>
        </section>
      </div>
      <section
        className={styles.supporting}
        aria-label="More workspace insights"
      >
        {[
          {
            title: "Lifetime donations",
            value: money(d.totalDonations),
            detail: "Completed INR payments",
            href: "/admin/donations",
            Icon: Heart,
          },
          {
            title: "Certificates issued",
            value: number(d.certificates),
            detail: "All time",
            href: "/admin/certificates",
            Icon: Award,
          },
          {
            title: "Active autopay",
            value: number(d.autopay),
            detail: "Current subscriptions",
            href: null,
            Icon: Repeat2,
          },
          {
            title: "Referral contributions",
            value: money(d.referrals),
            detail: `Last ${d.days} days · INR`,
            href: "/admin/referrals",
            Icon: Link2,
          },
        ].map(({ title, value, detail, href, Icon }) => {
          const content = (
            <>
              <Icon size={19} />
              <span>
                <small>{title}</small>
                <strong>{value}</strong>
                <small>{detail}</small>
              </span>
              {href && <ArrowUpRight size={15} />}
            </>
          );
          return href ? (
            <Link key={title} href={href}>
              {content}
            </Link>
          ) : (
            <div key={title}>{content}</div>
          );
        })}
      </section>
      <footer className={styles.footer}>
        <Sprout size={14} /> Every number represents someone making a
        difference.
        <span>
          Period comparisons include today, which is still in progress.
        </span>
      </footer>
    </div>
  );
}
