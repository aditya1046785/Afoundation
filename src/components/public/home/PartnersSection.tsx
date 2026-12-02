"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play } from "lucide-react";
import { homeGaramond, homeManrope } from "./homeFonts";
import styles from "./PartnersSection.module.css";

import type { Partner } from "@/lib/partners";

export function PartnersSection({ partners }: { partners: Partner[] }) {
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const logos = partners;
  // Keep short lists long enough to fill the marquee without an empty stretch.
  const marqueeLogos = Array.from(
    { length: logos.length ? Math.ceil(8 / logos.length) * logos.length : 0 },
    (_, index) => logos[index % logos.length],
  );
  const entrance = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: reducedMotion ? 0 : 0.7, delay: reducedMotion ? 0 : delay },
  });

  return (
    <section
      aria-labelledby="home-partners-heading"
      className={`${styles.section} ${homeManrope.variable} ${homeGaramond.variable}`}
    >
      <motion.div className={styles.heading} {...entrance(0)}>
        <p className={styles.eyebrow}>Our Supporters</p>
        <h2 id="home-partners-heading">Partners Who <span>Believe</span> in Our Mission</h2>
        <p className={styles.subtitle}>Organisations walking with us to empower lives</p>
      </motion.div>

      <div className={styles.marquees} data-paused={paused} onFocusCapture={() => setPaused(true)}>
        {[false, true].map((reverse, row) => (
          <motion.div
            key={row}
            className={`${styles.row} ${reverse ? styles.reverse : ""}`}
            aria-hidden={reverse || undefined}
            {...entrance(0.2 + row * 0.2)}
          >
            <div className={styles.track}>
              {[0, 1].map((copy) => (
                <div key={copy} className={styles.group} aria-hidden={copy === 1 || undefined}>
                  {(reverse ? [...marqueeLogos].reverse() : marqueeLogos).map((logo, index) => (
                    <a key={`${copy}-${index}`} href={logo.href} target="_blank" rel="noopener noreferrer" className={styles.card} tabIndex={copy === 0 && !reverse && index < logos.length ? 0 : -1} aria-hidden={index >= logos.length || undefined}>
                      <Image src={logo.src} alt={logo.name} width={120} height={56} className={styles.logo} />
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
        <div className={styles.staticGrid}>
          {logos.map((logo, index) => (
            <a key={index} href={logo.href} target="_blank" rel="noopener noreferrer" className={styles.card}>
              <Image src={logo.src} alt={logo.name} width={120} height={56} className={styles.logo} />
            </a>
          ))}
        </div>
      </div>

      <div className={styles.footer}>
        {!partners.length && <p className={styles.pending}>Join our growing community of supporters.</p>}
        <Link href="/contact" className={styles.cta}>
          Become a Partner <ArrowRight size={17} aria-hidden="true" />
        </Link>
        {partners.length > 0 && <button type="button" className={styles.pause} onClick={() => setPaused(!paused)} aria-label={paused ? "Play partner logo animation" : "Pause partner logo animation"}>
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
          {paused ? "Play animation" : "Pause animation"}
        </button>}
      </div>
    </section>
  );
}
