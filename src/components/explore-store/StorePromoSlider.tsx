"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ROUTES } from "@/lib/routes";
import { normalizeStoreImageUrl } from "./exploreStoreMappers";
import type {
  ExploreStoreBanner,
  ExploreStoreFeaturedCategory,
} from "@/types/exploreStore";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CrownIcon,
  DumbbellIcon,
  MegaphoneIcon,
  ScanLineIcon,
} from "./StoreIcons";
import { getCategoryCounts, getProductById } from "./storeService";
import { StoreCategory, StoreProduct } from "./types";

interface StorePromoSliderProps {
  selectedCategory: StoreCategory;
  onSelectCategory: (category: StoreCategory) => void;
  onExploreHighProtein: () => void;
  onSelectProduct: (product: StoreProduct) => void;
  onScrollToApp: () => void;
  savedCount: number;
  onOpenMyList: () => void;
  banners?: ExploreStoreBanner[];
  featuredCategories?: ExploreStoreFeaturedCategory[];
  isLoading?: boolean;
  selectedCategoryId?: number;
  onSelectCategoryId?: (categoryId: number | undefined) => void;
}

type CategoryVisual =
  | { kind: "single"; src: string }
  | { kind: "collage"; srcs: [string, string] };

const CATEGORY_VISUALS: Record<Exclude<StoreCategory, "All">, CategoryVisual> = {
  "Breakfast & Oats": {
    kind: "single",
    src: "/images/categories/ab241d87-da5b-4830-b38f-1a6cd30d0d41.webp",
  },
  "Biscuits & Cookies": {
    kind: "single",
    src: "/images/categories/image.png",
  },
  "Snacks & Bars": {
    kind: "collage",
    srcs: [
      "/images/51jz+l8ve3L._SL1080_.jpg",
      "/images/61rrIhK0vNL._SL1500_.jpg",
    ],
  },
  "Beverages & Juices": {
    kind: "single",
    src: "/images/categories/42360a5c-b732-4979-8a9b-4e6af192b6d9.webp",
  },
  "Dairy & Curd": {
    kind: "single",
    src: "/images/categories/474e6e58-1894-4378-86f1-168cc7266d1a.webp",
  },
  "Noodles & Meals": {
    kind: "single",
    src: "/images/categories/3b0ce887-3b38-4450-b7da-9da0ad8b799d.webp",
  },
  "Spreads & Butters": {
    kind: "collage",
    srcs: [
      "/images/61b+Op2zquL._SL1080_.jpg",
      "/images/51xH3fQ6DqL._SL1000_.jpg",
    ],
  },
  "Chocolates & Sweets": {
    kind: "single",
    src: "/images/categories/image copy.png",
  },
  "Herbs & Spices": {
    kind: "single",
    src: "/images/categories/38047553-95f3-47c6-a1ff-4794e1227d3a.webp",
  },
  "Frozen & Quick Bites": {
    kind: "single",
    src: "/images/categories/366e5b7d-2028-4935-b9f1-75bfa085c3d7.webp",
  },
};

export default function StorePromoSlider({
  selectedCategory,
  onSelectCategory,
  onExploreHighProtein,
  onSelectProduct,
  onScrollToApp,
  savedCount,
  onOpenMyList,
  banners,
  featuredCategories,
  isLoading = false,
  selectedCategoryId,
  onSelectCategoryId,
}: StorePromoSliderProps) {
  const hasLiveBanners = Boolean(banners && banners.length > 0);
  const slideCount = hasLiveBanners ? banners!.length : 0;
  const trackRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const dragStateRef = useRef({
    down: false,
    moved: false,
    startX: 0,
    scrollLeft0: 0,
  });

  const activeSlideRef = useRef(0);

  useEffect(() => {
    activeSlideRef.current = activeSlide;
  }, [activeSlide]);



  const categoryCounts = useMemo(
    () => getCategoryCounts().filter((item) => item.category !== "All"),
    []
  );

  const oatsProduct = useMemo(() => getProductById("rolled-oats-1kg"), []);

  const goToSlide = useCallback((index: number, behavior: ScrollBehavior = "smooth") => {
    if (slideCount <= 0) return;
    const next = ((index % slideCount) + slideCount) % slideCount;
    setActiveSlide(next);
    activeSlideRef.current = next;
    const track = trackRef.current;
    if (track) {
      track.scrollTo({
        left: next * track.clientWidth,
        behavior,
      });
    }
  }, [slideCount]);

  useEffect(() => {
    if (isPaused || slideCount <= 1) return;
    const timer = window.setInterval(() => {
      goToSlide(activeSlideRef.current + 1);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isPaused, activeSlide, slideCount, goToSlide]);

  useEffect(() => {
    const syncTrackPosition = () => {
      const track = trackRef.current;
      if (!track || track.clientWidth === 0 || dragStateRef.current.down) return;
      track.scrollTo({
        left: activeSlideRef.current * track.clientWidth,
        behavior: "auto",
      });
    };

    const track = trackRef.current;
    if (!track) return;

    window.addEventListener("resize", syncTrackPosition);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(syncTrackPosition);
      observer.observe(track);
    }

    return () => {
      window.removeEventListener("resize", syncTrackPosition);
      observer?.disconnect();
    };
  }, []);

  const updateStripArrows = useCallback(() => {
    const el = stripRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft >= 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateStripArrows();
    window.addEventListener("resize", updateStripArrows);
    return () => window.removeEventListener("resize", updateStripArrows);
  }, [updateStripArrows]);

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0 || dragStateRef.current.down) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    if (index !== activeSlide && index >= 0 && index < slideCount) {
      setActiveSlide(index);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    dragStateRef.current = {
      down: true,
      moved: false,
      startX: e.pageX,
      scrollLeft0: track.scrollLeft,
    };
    setIsDragging(true);
    setIsPaused(true);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const state = dragStateRef.current;
      const track = trackRef.current;
      if (!state.down || !track) return;
      const dx = e.pageX - state.startX;
      if (Math.abs(dx) > 5) state.moved = true;
      track.scrollLeft = state.scrollLeft0 - dx;
    };

    const handleMouseUp = (e: MouseEvent) => {
      const state = dragStateRef.current;
      const track = trackRef.current;
      if (!state.down || !track) return;
      state.down = false;
      setIsDragging(false);
      setIsPaused(false);

      if (!state.moved || track.clientWidth === 0) return;

      const dx = e.pageX - state.startX;
      const baseIndex = Math.round(state.scrollLeft0 / track.clientWidth);
      let nextIndex = baseIndex;
      if (dx < -60) nextIndex = baseIndex + 1;
      else if (dx > 60) nextIndex = baseIndex - 1;
      const clamped = Math.max(0, Math.min(slideCount - 1, nextIndex));
      goToSlide(clamped);

      // Clear moved flag on the next tick in case no click event fires
      window.setTimeout(() => {
        dragStateRef.current.moved = false;
      }, 0);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [goToSlide, slideCount]);

  const scrollStrip = (direction: -1 | 1) => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 426, behavior: "smooth" });
  };

  return (
    <section
      className="pb-2 pt-3 sm:pb-4 sm:pt-5"
      style={{
        background:
          "radial-gradient(70% 120% at 92% 0%, #D9F3E3 0%, #F1FAF4 45%, #FFFFFF 82%)",
      }}
    >
      <div className="mx-auto max-w-[1248px] px-4 sm:px-6">
        {/* Breadcrumb + My List Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <nav
            className="flex items-center gap-1.5 text-[13px] font-semibold text-[#4A5E52]"
            aria-label="Breadcrumb"
          >
            <Link
              href={ROUTES.home}
              className="transition-colors hover:text-[#0A5C2B]"
            >
              Home
            </Link>
            <ChevronRightIcon className="h-3.5 w-3.5 text-[#8AA093]" />
            <span className="font-bold text-[#14261B]" aria-current="page">
              Explore Store
            </span>
          </nav>


        </div>

        {/* Promo Slider */}
        <div
          className="relative"
          aria-roledescription="carousel"
          aria-label="Promotions"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            if (!dragStateRef.current.down) setIsPaused(false);
          }}
        >
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            onMouseDown={handleMouseDown}
            onClickCapture={(e) => {
              if (dragStateRef.current.moved) {
                e.preventDefault();
                e.stopPropagation();
                dragStateRef.current.moved = false;
              }
            }}
            className={`flex overflow-x-auto rounded-2xl select-none [scrollbar-width:none] sm:rounded-[24px] [&::-webkit-scrollbar]:hidden ${isDragging
              ? "cursor-grabbing scroll-auto"
              : "cursor-grab snap-x snap-mandatory scroll-smooth"
              }`}
          >
            {isLoading ? (
              <div
                aria-label="Loading banners"
                className="flex min-h-[156px] w-full flex-none items-center justify-center rounded-2xl bg-[#F3F5F4] min-[500px]:min-h-[192px] sm:min-h-[210px] sm:rounded-[24px] md:min-h-[224px] lg:min-h-[240px]"
              >
                <img
                  src="/data/loader.gif"
                  alt="Loading..."
                  className="h-12 w-12 object-contain"
                />
              </div>
            ) : hasLiveBanners ? (
              banners!.map((banner, idx) => {
                const themes = [
                  {
                    background:
                      "linear-gradient(110deg, #C9F0E0 0%, #A6E3CF 100%)",
                    color: "#0A5C2B",
                  },
                  {
                    background:
                      "linear-gradient(110deg, #FFF1D6 0%, #FFE0A3 100%)",
                    color: "#7C2D12",
                  },
                  {
                    background:
                      "linear-gradient(110deg, #E0F2FE 0%, #BAE6FD 100%)",
                    color: "#0C4A6E",
                  },
                  {
                    background:
                      "linear-gradient(110deg, #F3E8FF 0%, #E9D5FF 100%)",
                    color: "#4C1D95",
                  },
                ];
                const theme = themes[idx % themes.length];
                const isExternal = banner.cta_url.startsWith("http");

                return (
                  <div
                    key={banner.id}
                    className="group relative grid min-h-[156px] w-full flex-none snap-start grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-2 overflow-hidden rounded-2xl px-4 pb-3 pt-4 min-[380px]:gap-x-3 min-[380px]:gap-y-2.5 min-[380px]:px-5 min-[380px]:pb-3.5 min-[380px]:pt-4 min-[500px]:min-h-[192px] min-[500px]:grid-rows-[auto_auto] min-[500px]:gap-x-4 min-[500px]:gap-y-3.5 min-[500px]:px-6 min-[500px]:py-5 sm:min-h-[210px] sm:gap-x-5 sm:gap-y-4 sm:rounded-[24px] sm:px-7 sm:py-6 md:min-h-[224px] md:gap-x-6 md:px-9 md:py-7 lg:min-h-[240px] lg:gap-x-8 lg:gap-y-[18px] lg:px-9 lg:py-8"
                    style={theme}
                    aria-label={`${idx + 1} of ${banners!.length}`}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-10 -right-8 h-[140px] w-[140px] rounded-full bg-white/25 min-[500px]:bottom-auto min-[500px]:right-4 min-[500px]:-top-14 min-[500px]:h-[190px] min-[500px]:w-[190px] sm:-top-16 sm:right-6 sm:h-[210px] sm:w-[210px] md:right-14 md:h-[240px] md:w-[240px] lg:-top-[70px] lg:right-[110px] lg:h-[270px] lg:w-[270px]"
                    />
                    <div className="relative z-10 col-[1/span_2] row-start-1 min-w-0 max-w-[680px] min-[500px]:col-[1/2] min-[500px]:self-end">
                      <span className="mb-2 inline-flex h-[24px] items-center gap-1.5 rounded-full bg-white/60 px-2.5 text-[10px] font-black uppercase tracking-[0.06em] sm:mb-2.5 sm:h-[26px] sm:text-[11px]">
                        {banner.badge}
                      </span>
                      <h2 className="text-balance text-[clamp(1.125rem,3.3vw,2.3rem)] font-black uppercase leading-[1.06] tracking-[-0.015em]">
                        {banner.title}
                      </h2>
                      <p className="mt-1.5 max-w-[520px] text-[13px] font-semibold leading-snug opacity-85 sm:mt-2 sm:text-[15px]">
                        {banner.description}
                      </p>
                    </div>
                    <div className="relative z-10 col-[1/2] row-start-2 self-center min-[500px]:self-start">
                      {isExternal ? (
                        <a
                          href={banner.cta_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#14261B] px-4 text-[12.5px] font-extrabold text-white transition-transform hover:scale-[1.02] sm:h-10 sm:px-5 sm:text-[13.5px]"
                        >
                          {banner.cta_text}
                          <ChevronRightIcon className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <Link
                          href={banner.cta_url}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#14261B] px-4 text-[12.5px] font-extrabold text-white transition-transform hover:scale-[1.02] sm:h-10 sm:px-5 sm:text-[13.5px]"
                        >
                          {banner.cta_text}
                          <ChevronRightIcon className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                    {banner.image ? (
                      <div className="relative z-10 col-[2/3] row-start-2 flex items-center justify-end min-[500px]:row-span-2 min-[500px]:row-start-1">
                        <img
                          src={normalizeStoreImageUrl(banner.image)}
                          alt={banner.title}
                          style={{
                            transitionProperty: "transform, scale, rotate",
                            transitionDuration: "0.4s",
                            transitionTimingFunction: "cubic-bezier(0.2, 0.8, 0.2, 1)",
                          }}
                          className="h-[90px] w-[90px] rounded-xl object-contain group-hover:-rotate-2 group-hover:scale-[1.07] sm:h-[140px] sm:w-[140px] md:h-[165px] md:w-[165px]"
                          loading="lazy"
                        />
                      </div>
                    ) : null}
                  </div>
                );
              })
            ) : null}
          </div>

          {/* Dots */}
          <div className="mt-2.5 flex justify-center gap-1.5">
            {Array.from({ length: slideCount }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Go to promotion ${idx + 1}`}
                aria-current={activeSlide === idx ? "true" : undefined}
                onClick={() => goToSlide(idx)}
                className={`h-2 cursor-pointer rounded-full border-0 p-0 transition-all duration-300 ${activeSlide === idx
                  ? "w-[26px] bg-[#007A37]"
                  : "w-2 bg-[#C9D8CF] hover:bg-[#9FB7AA]"
                  }`}
              />
            ))}
          </div>
        </div>

        {/* Level-1 Category Strip */}
        <div className="mt-4 sm:mt-6">
          <div className="mb-2.5 flex items-center justify-between gap-3 sm:mb-3">
            <h2 className="text-[1.08rem] font-extrabold tracking-[-0.01em] text-[#14261B] sm:text-[20px]">
              Browse by category
            </h2>
          </div>

          {/* Strip with prev/next arrows on its edges, centred on the tiles
              (shown only when there is more to scroll in that direction).
              Same pattern as "Recommended Products" on the product page. */}
          <div className="relative">
            <button
              type="button"
              onClick={() => scrollStrip(-1)}
              aria-label="Scroll categories left"
              tabIndex={canScrollLeft ? 0 : -1}
              aria-hidden={!canScrollLeft}
              className={`absolute left-1 top-[50px] z-10 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[#DCE5DF] bg-white/95 text-[#14261B] shadow-[0_6px_18px_rgba(20,38,27,0.16)] backdrop-blur transition hover:bg-[#EAF7EF] sm:-left-5 sm:top-[68px] ${canScrollLeft ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
            >
              <ChevronLeftIcon className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => scrollStrip(1)}
              aria-label="Scroll categories right"
              tabIndex={canScrollRight ? 0 : -1}
              aria-hidden={!canScrollRight}
              className={`absolute right-1 top-[50px] z-10 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[#DCE5DF] bg-white/95 text-[#14261B] shadow-[0_6px_18px_rgba(20,38,27,0.16)] backdrop-blur transition hover:bg-[#EAF7EF] sm:-right-5 sm:top-[68px] ${canScrollRight ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
            >
              <ChevronRightIcon className="h-[18px] w-[18px]" />
            </button>

            <div
              ref={stripRef}
              onScroll={updateStripArrows}
              role="tablist"
              aria-label="Categories"
              className="grid auto-cols-[92px] grid-flow-col gap-2.5 overflow-x-auto scroll-smooth px-1 pb-1.5 pt-1 [scroll-padding-left:4px] [scroll-snap-type:x_proximity] [scrollbar-width:none] sm:auto-cols-[128px] sm:gap-3.5 sm:pb-2.5 [&::-webkit-scrollbar]:hidden"
            >
              {isLoading ? (
                Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    aria-hidden="true"
                    className="flex snap-start flex-col items-center gap-2"
                  >
                    <div className="flex h-[92px] w-[92px] items-center justify-center rounded-[14px] bg-[#F3F5F4] sm:h-[128px] sm:w-[128px] sm:rounded-[18px]">
                      <img
                        src="/data/loader.gif"
                        alt="Loading..."
                        className="h-8 w-8 object-contain"
                      />
                    </div>
                    <div className="h-3.5 w-16 animate-pulse rounded bg-[#F3F5F4]" />
                  </div>
                ))
              ) : featuredCategories && featuredCategories.length > 0
                ? featuredCategories.map((item) => {
                  const isSelected =
                    selectedCategoryId === item.id ||
                    selectedCategory === item.name;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => {
                        if (onSelectCategoryId) {
                          onSelectCategoryId(isSelected ? undefined : item.id);
                        } else {
                          onSelectCategory(
                            isSelected ? "All" : (item.name as StoreCategory)
                          );
                        }
                      }}
                      className="group flex cursor-pointer snap-start flex-col items-center gap-2 bg-transparent p-0 text-center text-[#14261B]"
                    >
                      <span
                        className={`relative grid h-[92px] w-[92px] place-items-center overflow-hidden rounded-[14px] bg-[#F3F5F4] transition-shadow duration-200 group-hover:shadow-[0_12px_24px_rgba(10,92,43,0.13)] sm:h-[128px] sm:w-[128px] sm:rounded-[18px] ${isSelected
                          ? "ring-[2.5px] ring-[#007A37]"
                          : "ring-1 ring-inset ring-[#14261B]/5"
                          }`}
                      >
                        <img
                          src={normalizeStoreImageUrl(item.image)}
                          alt={item.name}
                          style={{
                            transitionProperty: "transform, scale, rotate",
                            transitionDuration: "0.4s",
                            transitionTimingFunction: "cubic-bezier(0.2, 0.8, 0.2, 1)",
                          }}
                          className="h-full w-full object-cover group-hover:-rotate-2 group-hover:scale-[1.07]"
                          loading="lazy"
                        />
                      </span>
                      <b
                        className={`line-clamp-2 max-w-[92px] text-[0.8rem] font-extrabold leading-[1.25] sm:max-w-[128px] sm:text-[14.72px] ${isSelected ? "text-[#007A37]" : "text-[#14261B]"
                          }`}
                      >
                        {item.name}
                      </b>
                    </button>
                  );
                })
                : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

