"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { DonationToggle } from "./DonationToggle";
import { DonateForm } from "./DonateForm";
import { AutopayForm } from "./AutopayForm";

interface DonatePageContentProps {
    presetAmounts: number[];
    purposes: string[];
    event?: { id: string; title: string; minimumDonation: number };
    eventUnavailable?: boolean;
}

export function DonatePageContent({ presetAmounts, purposes, event, eventUnavailable }: DonatePageContentProps) {
    const [donationType, setDonationType] = useState<"one-time" | "autopay">("one-time");

    if (eventUnavailable) return <div role="alert" className="rounded-2xl border bg-white p-8">This event is no longer accepting donations. <a href="/events" className="underline">View events</a></div>;

    return (
        <div>
            {/* Toggle Component */}
            {!event && <DonationToggle
                isDonationType={donationType}
                setIsDonationType={setDonationType}
            />}

            {/* Forms with animation */}
            <AnimatePresence mode="wait">
                {donationType === "one-time" ? (
                    <DonateForm key="donate-form" presetAmounts={presetAmounts} purposes={purposes} event={event} />
                ) : (
                    <AutopayForm key="autopay-form" purposes={purposes} />
                )}
            </AnimatePresence>
        </div>
    );
}
