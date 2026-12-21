"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import ProductPackThumbnail from "./ProductPackThumbnail";
import { getGradeMeta, getTrendingCities, getTrendingInCity } from "./storeService";
import { CityTrendingMetric, StoreProduct } from "./types";

interface TrendingInCitySectionProps {
  selectedCity: string;
  onSelectCity: (city: string) => void;
  onSelectProduct: (product: StoreProduct) => void;
}

function LocationPinIcon() {
  return (
    <svg viewBox="0 0 24 28" className="h-5 w-4 shrink-0" aria-hidden="true">
      <path d="M12 1C6.48 1 2 5.48 2 11c0 7.1 10 16 10 16V1Z" fill="#FF0036" />
      <path d="M12 1c5.52 0 10 4.48 10 10 0 7.1-10 16-10 16V1Z" fill="#D9002B" />
      <circle cx="12" cy="11" r="4.4" fill="#FFFFFF" />
    </svg>
  );
}

function MetricCircleIcon({
  type,
  color,
}: {
  type: CityTrendingMetric["iconType"];
  color: string;
}) {
  return (
    <span
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white shadow-2xs ring-1 ring-black/5 sm:h-10 sm:w-10"
      style={{ color }}
      aria-hidden="true"
    >
      {type === "trend" && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4.5 w-4.5">
          <path d="M3 17l6-6 4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17 7h4v4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {type === "cart" && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4.5 w-4.5">
          <path d="M3 4h2l2.4 10.5a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 7H6.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="9.5" cy="19.5" r="1.2" fill="currentColor" />
          <circle cx="17.5" cy="19.5" r="1.2" fill="currentColor" />
        </svg>
      )}
      {type === "star" && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4.5 w-4.5">
          <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9L12 3Z" strokeLinejoin="round" />
        </svg>
      )}
      {type === "grid" && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4.5 w-4.5">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
        </svg>
      )}
    </span>
  );
}

export default function TrendingInCitySection({
  selectedCity,
  onSelectCity,
  onSelectProduct,
}: TrendingInCitySectionProps) {
  const cities = getTrendingCities();
  const { landmarkImage, metrics, rankedItems } =
    getTrendingInCity(selectedCity);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dropdownOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  return (
    <section
      aria-labelledby="trending-city-heading"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#FAFDFB] via-[#F4FBF6] to-[#FAFDFB] px-4 pb-12 pt-8 sm:px-6 sm:pb-14 sm:pt-10 md:px-8 lg:px-12 lg:pb-16"
    >
      <div className="relative mx-auto max-w-[1200px] 2xl:max-w-[1360px]">
        {/* Header Row: Fire Icon + Heading + City Landmark + Custom City Dropdown */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3 sm:gap-3.5">
            <span
              className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFF3E6] text-lg shadow-2xs ring-1 ring-[#FDE2C4] sm:h-11 sm:w-11 sm:text-xl"
              aria-hidden="true"
            >
              🔥
            </span>
            <div className="min-w-0">
              <h2
                id="trending-city-heading"
                className="text-[22px] font-extrabold tracking-tight text-[#14261B] sm:text-[26px] lg:text-[30px]"
              >
                Trending in{" "}
                <span className="text-[#00863D]">{selectedCity}</span>
              </h2>
              <p className="mt-0.5 text-[13px] text-[#4B5563] sm:text-sm">
                See what people in {selectedCity} are buying the most this week.
              </p>
            </div>
          </div>

          {/* Right Group: City Landmark Illustration (left of dropdown) + City Dropdown */}
          <div className="flex w-full items-center gap-6 sm:w-auto sm:self-auto">
            <Image
              src={landmarkImage}
              alt=""
              width={340}
              height={136}
              aria-hidden="true"
              className="pointer-events-none hidden h-32 w-auto shrink-0 object-contain opacity-95 lg:block"
            />

            {/* Custom Professional City Dropdown */}
            <div ref={dropdownRef} className="relative w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
              aria-label="Select city"
              className={`inline-flex w-full min-w-[178px] items-center justify-between gap-3 rounded-full border-[1.5px] bg-white px-4 py-2.5 text-sm font-semibold text-[#14261B] shadow-[0_4px_16px_rgba(13,94,51,0.08)] transition sm:w-auto ${
                dropdownOpen
                  ? "border-[#007A37] ring-2 ring-[#007A37]/15"
                  : "border-[#E2EAE5] hover:border-[#007A37]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <LocationPinIcon />
                <span>{selectedCity}</span>
              </span>
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                className={`h-4 w-4 text-[#4B5563] transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180 text-[#007A37]" : ""
                }`}
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {dropdownOpen && (
              <ul
                role="listbox"
                aria-label="Cities"
                className="absolute left-0 z-30 mt-2 w-full min-w-[200px] rounded-2xl border border-[#DCE5DF] bg-white p-1.5 shadow-[0_14px_32px_rgba(0,0,0,0.12)] sm:left-auto sm:right-0"
              >
                {cities.map((city) => {
                  const isSelected = city === selectedCity;
                  return (
                    <li key={city}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onSelectCity(city);
                          setDropdownOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition ${
                          isSelected
                            ? "bg-[#E8F5EC] text-[#0D5E33]"
                            : "text-[#14261B] hover:bg-[#F4FBF6]"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <LocationPinIcon />
                          <span>{city}</span>
                        </span>
                        {isSelected && (
                          <svg
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            className="h-4 w-4 text-[#007A37]"
                            aria-hidden="true"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            </div>
          </div>
        </div>

        {/* 4 Pastel City Metric Cards */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:gap-3.5 lg:grid-cols-4">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className={`flex min-w-0 items-center gap-2.5 rounded-2xl border px-3 py-2.5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] sm:gap-3.5 sm:px-4 sm:py-3.5 ${metric.bgClass} ${metric.borderClass}`}
            >
              <MetricCircleIcon type={metric.iconType} color={metric.iconColor} />
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-extrabold text-[#14261B] sm:text-[15px]">
                  {metric.value}
                </p>
                <p className="truncate text-[11px] text-[#4B5563] sm:text-xs">{metric.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Ranked Product Cards (#1 - #6) */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-3 xl:grid-cols-6">
          {rankedItems.map(({ product, trendPercent }, index) => {
            const gradeMeta = getGradeMeta(product.grade);

            return (
              <button
                key={product.id}
                type="button"
                onClick={() => onSelectProduct(product)}
                className="group flex min-h-[215px] w-full min-w-0 flex-col justify-between rounded-2xl border border-[#DCEFE2] bg-gradient-to-b from-[#F7FCF8] to-white px-2.5 py-3 text-center shadow-[0_4px_16px_rgba(13,94,51,0.04)] transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#00A859] hover:shadow-[0_12px_26px_rgba(0,122,55,0.1)] sm:min-h-[240px] sm:px-[12px] sm:py-[14px]"
              >
                {/* Top Row: #1 + ▲ 18% */}
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="text-xs font-extrabold text-[#007A37] sm:text-sm">
                    #{index + 1}
                  </span>

                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#E8F5EC] px-2 py-0.5 text-[10.5px] font-bold text-[#007A37] sm:px-2.5 sm:text-[11px]">
                    <span aria-hidden="true">▲</span>
                    {trendPercent}%
                  </span>
                </div>

                {/* Centered Product Image */}
                <div className="my-2 flex items-center justify-center transition-transform duration-200 group-hover:scale-105 sm:my-2.5">
                  <ProductPackThumbnail product={product} size="md" />
                </div>

                {/* Centered Title, Brand & Score Row */}
                <div className="w-full">
                  <h3 className="line-clamp-2 min-h-[36px] text-[13px] font-bold leading-snug text-[#14261B] group-hover:text-[#0D5E33] sm:min-h-[38px] sm:text-[14px]">
                    {product.name}
                  </h3>
                  <p className="mt-1 truncate text-[11px] font-medium text-[#6B7280] sm:text-xs">
                    {product.brand}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-[11px] sm:gap-2 sm:text-xs">
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: gradeMeta.dotColor }}
                      aria-hidden="true"
                    />
                    <span className="font-extrabold text-[#14261B]">
                      {product.score}/100
                    </span>
                    <span
                      className="h-3 w-px bg-[#D5E2DA]"
                      aria-hidden="true"
                    />
                    <span className="font-medium text-[#4B5563]">
                      {product.verdict}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
