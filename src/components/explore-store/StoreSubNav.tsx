"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ROUTES } from "@/lib/routes";
import { StoreSubTab } from "./types";

interface StoreSubNavProps {
  activeTab: StoreSubTab;
  onSelectTab: (tab: StoreSubTab) => void;
  listCount?: number;
  onOpenList?: () => void;
}

const SUB_NAV_TABS: { id: StoreSubTab; label: string; icon: string }[] = [
  { id: "categories", label: "Categories", icon: "🧺" },
  { id: "trending", label: "Trending", icon: "🔥" },
  { id: "all-products", label: "All products", icon: "🛍️" },
  { id: "insights", label: "Insights", icon: "📊" },
];

export default function StoreSubNav({
  activeTab,
  onSelectTab,
  listCount = 0,
  onOpenList,
}: StoreSubNavProps) {
  const [headerHeight, setHeaderHeight] = useState(106);

  useEffect(() => {
    const headerEl = document.querySelector("header");
    if (!headerEl) return;

    const updateHeight = () => {
      const nextHeight = Math.ceil(headerEl.getBoundingClientRect().height);
      if (nextHeight > 0) {
        setHeaderHeight(nextHeight);
      }
    };

    const observer = new ResizeObserver(updateHeight);
    observer.observe(headerEl);
    // Initial sync via animation frame to avoid synchronous setState in effect
    const rafId = window.requestAnimationFrame(updateHeight);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      style={{ top: `${headerHeight}px` }}
      className="sticky z-30 w-full border-b border-[#E5E7EB] bg-white px-4 py-2.5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] sm:px-6 sm:py-3 md:px-8 lg:px-12 lg:py-3.5"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between lg:gap-3 2xl:max-w-[1360px]">
        {/* Left Navigation Tabs — horizontal scroll on mobile, wrap on tablet+ */}
        <nav
          aria-label="Explore Store sections"
          className="flex min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:gap-2 sm:overflow-visible lg:gap-2.5"
        >
          {SUB_NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-bold whitespace-nowrap transition-all sm:gap-2 sm:px-4 sm:py-2 sm:text-[14.5px] lg:gap-2.5 lg:px-5 lg:py-2.5 lg:text-[15px] ${
                  isActive
                    ? "bg-[#007A37] text-white shadow-[0_4px_12px_rgba(0,122,55,0.2)]"
                    : "text-[#1F2937] hover:bg-[#F3F4F6] hover:text-[#0D5E33]"
                }`}
              >
                <span className="text-sm leading-none sm:text-base" aria-hidden="true">
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Action Pills */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5 lg:shrink-0 lg:gap-3">
          <Link
            href={ROUTES.store.basket}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#E8F5EC] px-3.5 py-2 text-[13px] font-bold text-[#0D5E33] whitespace-nowrap transition hover:bg-[#D8EFE0] sm:gap-2 sm:px-4 sm:py-2 sm:text-[14.5px] lg:px-5 lg:py-2.5 lg:text-[15px]"
          >
            <span className="text-sm leading-none sm:text-base" aria-hidden="true">
              🧺
            </span>
            <span>My basket</span>
          </Link>

          <button
            type="button"
            onClick={onOpenList}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#F2DF8D] bg-[#FEF5C8] px-3.5 py-1.5 text-[13px] font-bold text-[#14261B] whitespace-nowrap transition hover:bg-[#FDF0AE] sm:gap-2 sm:px-4 sm:py-2 sm:text-[14.5px] lg:px-5 lg:text-[15px]"
          >
            <span className="text-sm leading-none sm:text-base" aria-hidden="true">
              ♡
            </span>
            <span>My list</span>
            <span className="ml-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FFC800] text-[11px] font-extrabold text-[#14261B] sm:h-6 sm:w-6 sm:text-xs">
              {listCount}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
