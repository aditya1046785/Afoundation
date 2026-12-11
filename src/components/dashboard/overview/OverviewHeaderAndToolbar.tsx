import Link from "next/link";
import { Plus, Sprout } from "lucide-react";
import { formatIstDate, formatIstTime } from "./overview-formatters";
import styles from "./OverviewLayout.module.css";

/** Overview page hero header with welcome message and manage donations CTA. */
export function OverviewHeader({ name }: { name: string }) {
  return (
    <header className={styles.heading}>
      <div>
        <p className={styles.eyebrow}>NIRASHRAY FOUNDATION / OVERVIEW</p>
        <h1>
          A little clarity.
          <br className={styles.mobileBreak} /> A bigger impact.
        </h1>
        <p className={styles.subtitle}>
          Welcome back, {name}. Here’s how your community is growing.
        </p>
      </div>
      <Link href="/admin/donations" className={styles.primaryButton}>
        <Plus size={16} /> Manage donations
      </Link>
    </header>
  );
}

/** Timestamp and reporting period switcher toolbar. */
export function OverviewToolbar({ updatedAt, days }: { updatedAt: string; days: number }) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.updated}>
        <span /> Updated {formatIstTime(updatedAt)} IST{" "}
        <span className={styles.desktopOnly}>· {formatIstDate(updatedAt)}</span>
      </div>
      <nav aria-label="Dashboard reporting period" className={styles.range}>
        {[30, 90, 365].map((rangeDays) => (
          <Link
            key={rangeDays}
            href={`/admin?range=${rangeDays}`}
            scroll={false}
            aria-current={days === rangeDays ? "page" : undefined}
            className={days === rangeDays ? styles.selectedRange : ""}
          >
            {rangeDays === 365 ? "1 year" : `${rangeDays} days`}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** Overview page footer note. */
export function OverviewFooter() {
  return (
    <footer className={styles.footer}>
      <Sprout size={14} /> Every number represents someone making a difference.
      <span>Period comparisons include today, which is still in progress.</span>
    </footer>
  );
}
