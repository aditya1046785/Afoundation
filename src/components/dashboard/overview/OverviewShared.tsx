import Link from "next/link";
import { ArrowUpRight, Sprout } from "lucide-react";
import styles from "./OverviewPanel.module.css";

/** Shared section panel header with optional link arrow. */
export function OverviewHeading({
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

/** Shared empty-state placeholder inside overview panels. */
export function OverviewEmpty({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.empty}>
      <Sprout size={23} />
      <p>{children}</p>
    </div>
  );
}
