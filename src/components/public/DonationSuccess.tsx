"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import styles from "./DonationSuccess.module.css";

interface DonationSuccessProps {
    wants80G: boolean | undefined;
    onReset: () => void;
}

export function DonationSuccess({ wants80G, onReset }: DonationSuccessProps) {
    const panelRef = useRef<HTMLElement>(null);

    useEffect(() => {
        panelRef.current?.focus({ preventScroll: true });
        panelRef.current?.scrollIntoView({ block: "center", behavior: "instant" });
    }, []);

    return (
        <section ref={panelRef} tabIndex={-1} aria-labelledby="donation-success-title" className={styles.success}>
            <h2 id="donation-success-title" className="sr-only">Donation received successfully. Thank you for your generous donation!</h2>
            <div className={styles.artwork}>
                <Image
                    src="/Gemini_Generated_Image_xi62mlxi62mlxi62.png"
                    alt="Nirashray Foundation. Donation received successfully. Thank you for your generous donation! आपका हृदय से धन्यवाद!"
                    width={2720}
                    height={1530}
                    sizes="(max-width: 639px) 180vw, (max-width: 1023px) 100vw, 800px"
                    loading="eager"
                    className={styles.image}
                />
            </div>
            <div className={styles.details}>
                <p className={styles.receipt}>
                    {wants80G ? "Your 80G receipt" : "Your donation receipt"} is available for download, and we will email it if delivery is available.
                </p>
                <Button onClick={onReset} variant="outline" className={styles.donateAgain}>
                    Make Another Donation
                </Button>
            </div>
        </section>
    );
}
