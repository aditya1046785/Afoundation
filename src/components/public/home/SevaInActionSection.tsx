"use client";

import { useState, type KeyboardEvent } from "react";
import { homeManrope, homeGaramond } from "./homeFonts";
import styles from "./HomeDesign.module.css";
import chronicleStyles from "./SevaChronicles.module.css";
import Image from "@/components/ui/site-image";
import { resolveSevaTabKey, type SevaTabId } from "@/logic/home-media-team";
import { SEVA_CHRONICLE_TABS } from "./sevaChroniclesData";

export function SevaInActionSection() {
  const [activeTab, setActiveTab] = useState<SevaTabId>("kitchen");

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const nextTab = resolveSevaTabKey(event.key, activeTab);
    if (!nextTab) return;
    event.preventDefault();
    setActiveTab(nextTab);
    document.getElementById(`tab-btn-${nextTab}`)?.focus();
  }

  return (
    <section
      data-home-section="stories"
      className={`${styles.section} ${homeManrope.variable} ${homeGaramond.variable} w-full py-20 bg-[#f6f3ee]`}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-[11px] leading-[14px] tracking-[0.06em] font-bold text-[#ab3600] uppercase tracking-wider">
            Ground Operations
          </span>
          <h2 className="font-[family-name:var(--font-home-heading)] text-[32px] leading-10 sm:text-5xl sm:leading-[56px] tracking-[-0.015em] font-semibold text-[#023727] mt-2">
            Seva in Action: Live Field Chronicles
          </h2>
          <p className="text-base leading-6 text-[#414944] mt-3">
            Explore photographic proof and real-time updates directly uploaded
            by our ground coordinators across Uttar Pradesh and Bihar.
          </p>

          <div
            role="tablist"
            aria-label="Seva field chronicles"
            className="mt-8 inline-flex p-1.5 bg-[#ebe8e3] rounded-[8px] overflow-x-auto max-w-full"
          >
            {SEVA_CHRONICLE_TABS.map((tab) => (
              <button
                key={tab.id}
                className={`px-4 py-2 rounded-[4px] text-xs leading-4 font-semibold transition-all ${activeTab === tab.id ? "bg-[#023727] text-white shadow-sm" : "text-[#414944] hover:text-[#023727]"}`}
                id={`tab-btn-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`tab-${tab.id}`}
                tabIndex={activeTab === tab.id ? 0 : -1}
                onKeyDown={handleTabKeyDown}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {SEVA_CHRONICLE_TABS.map((tab) => (
          <div
            key={tab.id}
            role="tabpanel"
            aria-labelledby={`tab-btn-${tab.id}`}
            hidden={activeTab !== tab.id}
            tabIndex={0}
            id={`tab-${tab.id}`}
          >
            <div className={chronicleStyles.chronicleGrid}>
              {tab.stories.map((story) => (
                <article key={story.title} className={chronicleStyles.chronicleStory}>
                  <Image
                    className={chronicleStyles.chronicleImage}
                    alt={story.alt}
                    src={story.src}
                    width={800}
                    height={600}
                    sizes="(min-width: 1024px) 580px, (min-width: 768px) 45vw, calc(100vw - 48px)"
                  />
                  <div className="flex flex-wrap gap-2 items-center justify-between text-[12px] text-[#5c665f]">
                    <span>{story.location}</span>
                    <span>{story.frequency}</span>
                  </div>
                  <h4 className="font-[family-name:var(--font-home-heading)] text-[22px] leading-[30px] font-semibold text-[#023727]">
                    {story.title}
                  </h4>
                  <p className="text-sm leading-5 text-[#414944] leading-relaxed">
                    {story.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
