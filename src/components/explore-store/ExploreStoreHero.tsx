"use client";

import Link from "next/link";
import ProductPackThumbnail from "./ProductPackThumbnail";
import { STORE_FILTER_OPTIONS } from "./mockData";
import { getGradeMeta } from "./storeService";
import { StoreFilterTag, StoreProduct } from "./types";

interface ExploreStoreHeroProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedTag: StoreFilterTag;
  onSelectTag: (tag: StoreFilterTag) => void;
  topPick: StoreProduct;
  mostScannedWarning: StoreProduct;
  onSelectProduct: (product: StoreProduct) => void;
}

function PickRow({
  product,
  thumbTint,
  onSelect,
}: {
  product: StoreProduct;
  thumbTint: string;
  onSelect: (product: StoreProduct) => void;
}) {
  const gradeMeta = getGradeMeta(product.grade);

  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      className="group flex w-full min-w-0 items-center gap-3 rounded-2xl border border-[#F1F5F9] bg-white p-2 text-left shadow-[0_2px_10px_rgba(0,0,0,0.03)] transition hover:border-[#007A37]/25 hover:bg-[#FAFDFB] sm:gap-3.5 sm:p-2.5"
    >
      <div
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl p-1 sm:h-16 sm:w-16"
        style={{ backgroundColor: thumbTint }}
      >
        <ProductPackThumbnail product={product} size="sm" />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[13.5px] font-bold text-[#111827] group-hover:text-[#007A37] sm:text-[15px]">
          {product.name}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs sm:mt-1.5 sm:gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: gradeMeta.dotColor }}
            aria-hidden="true"
          />
          <span className="font-extrabold text-[#111827]">
            {product.score}/100
          </span>
          <span className="text-[#6B7280]">{product.verdict}</span>
        </div>
      </div>
    </button>
  );
}

export default function ExploreStoreHero({
  searchQuery,
  onSearchChange,
  selectedTag,
  onSelectTag,
  topPick,
  mostScannedWarning,
  onSelectProduct,
}: ExploreStoreHeroProps) {
  const handleToggleTag = (tag: StoreFilterTag) => {
    onSelectTag(selectedTag === tag ? "all" : tag);
  };

  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#FAFBF9] via-[#F4FBF6] to-[#E6F5EB] px-4 pb-7 pt-5 sm:px-6 sm:pb-10 sm:pt-7 md:px-8 lg:px-12 lg:pt-8">
      <div className="mx-auto max-w-[1200px] 2xl:max-w-[1360px]">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs font-medium text-[#6B7280]">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="text-[#007A37] transition hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-[#374151]">Explore Store</li>
          </ol>
        </nav>

        <div className="mt-3.5 grid grid-cols-1 items-start gap-6 sm:mt-4 sm:gap-8 lg:grid-cols-[1.22fr_0.78fr] lg:items-center lg:gap-10">
          {/* Left Column: Heading, Search & Filter Chips */}
          <div className="min-w-0">
            <h1 className="fs-h1-hero text-[#0D5E33]">
              Find better food, faster.
            </h1>

            <p className="fs-p-lead mt-2.5 max-w-[52ch] text-[#4B5563] sm:mt-3">
              Search any packaged food to see its health score, grade and
              warnings. Then buy the good ones from your favourite store.
            </p>

            {/* Search Box */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="relative mt-5 flex h-[52px] w-full items-center gap-2.5 rounded-2xl border-2 border-[var(--line)] bg-white px-3.5 text-[15px] text-[#14261B] shadow-[0_4px_18px_rgba(0,0,0,0.03)] transition focus-within:border-[#00A859] sm:mt-[22px] sm:h-[60px] sm:gap-3 sm:px-[18px] sm:text-[17px] lg:h-[64px]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4 shrink-0 text-[#4B5563] sm:h-5 sm:w-5"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>

              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder='Search "ragi", "protein bar", "Green Ladle"...'
                aria-label="Search products"
                className="min-w-0 w-full bg-transparent px-[2px] py-[1px] text-[15px] text-[#14261B] outline-none placeholder:text-[#6B7280] sm:text-[17px]"
              />

              {searchQuery.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="shrink-0 rounded-full p-1 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                    <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                  </svg>
                </button>
              )}
            </form>

            {/* Goal Filter Chips */}
            <div
              className="mt-3.5 flex flex-wrap items-center gap-2 sm:mt-4 sm:gap-2.5"
              role="group"
              aria-label="Dietary and health filters"
            >
              {STORE_FILTER_OPTIONS.map((option) => {
                const isActive = selectedTag === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleToggleTag(option.id)}
                    aria-pressed={isActive}
                    className={`group inline-flex h-[36px] items-center gap-1.5 rounded-full border pl-[5px] pr-3 text-[13px] font-semibold whitespace-nowrap transition-colors duration-150 sm:h-[42px] sm:gap-2 sm:pl-[6px] sm:pr-[14px] sm:text-[14.72px] ${
                      isActive
                        ? "border-[#007A37] bg-[#007A37] text-white"
                        : "border-[var(--line)] bg-white text-[#14261B] hover:border-[#007A37] hover:bg-[#007A37] hover:text-white"
                    }`}
                  >
                    <span
                      className={`flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full text-xs transition-colors sm:h-[30px] sm:w-[30px] sm:text-sm ${
                        isActive
                          ? "bg-white/15"
                          : "bg-[#E8F5EC] group-hover:bg-white/15"
                      }`}
                      aria-hidden="true"
                    >
                      {option.icon}
                    </span>
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: This Week's Picks Card */}
          <div className="min-w-0 rounded-2xl border border-[#E5E7EB]/80 bg-white/95 p-4 shadow-[0_12px_36px_rgba(13,94,51,0.08)] sm:rounded-3xl sm:p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base" aria-hidden="true">
                  👑
                </span>
                <h2 className="text-[14.5px] font-extrabold text-[#0D5E33] sm:text-[15px]">
                  This Week&apos;s Picks
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onSelectProduct(topPick)}
                aria-label="Inspect top pick"
                className="rounded-full p-1 text-[#0D5E33] transition hover:bg-[#E8F5EC]"
              >
                <svg
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M7.22 4.22a.75.75 0 0 1 1.06 0l5.25 5.25a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 1 1-1.06-1.06L11.94 10 7.22 5.28a.75.75 0 0 1 0-1.06Z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:mt-3.5 sm:grid-cols-2 lg:grid-cols-1">
              <PickRow
                product={topPick}
                thumbTint="#FAF6DC"
                onSelect={onSelectProduct}
              />
              <PickRow
                product={mostScannedWarning}
                thumbTint="#F3EEF8"
                onSelect={onSelectProduct}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
