"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ROUTES } from "@/lib/routes";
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
}: StorePromoSliderProps) {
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

  const slideCount = 4;

  const categoryCounts = useMemo(
    () => getCategoryCounts().filter((item) => item.category !== "All"),
    []
  );

  const oatsProduct = useMemo(() => getProductById("rolled-oats-1kg"), []);

  const goToSlide = useCallback((index: number) => {
    const next = ((index % slideCount) + slideCount) % slideCount;
    setActiveSlide(next);
    const track = trackRef.current;
    if (track) {
      track.scrollTo({
        left: next * track.clientWidth,
        behavior: "smooth",
      });
    }
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => {
        const next = (prev + 1) % slideCount;
        const track = trackRef.current;
        if (track) {
          track.scrollTo({
            left: next * track.clientWidth,
            behavior: "smooth",
          });
        }
        return next;
      });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused]);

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

      const dx = e.pageX - state.startX;
      const baseIndex = Math.round(state.scrollLeft0 / track.clientWidth);
      let nextIndex = baseIndex;
      if (dx < -60) nextIndex = baseIndex + 1;
      else if (dx > 60) nextIndex = baseIndex - 1;
      const clamped = Math.max(0, Math.min(slideCount - 1, nextIndex));
      goToSlide(clamped);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [goToSlide]);

  const scrollStrip = (direction: -1 | 1) => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 426, behavior: "smooth" });
  };

  return (
    <section
      className="pb-5 pt-5"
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
            className={`flex overflow-x-auto rounded-[24px] select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${isDragging
                ? "cursor-grabbing scroll-auto"
                : "cursor-grab snap-x snap-mandatory scroll-smooth"
              }`}
          >
            {/* Slide 1: FactsScan Pro */}
            <div
              className="group relative flex min-h-[180px] w-full flex-none snap-start items-center overflow-hidden rounded-[24px] px-5 py-[22px] sm:min-h-[210px] sm:px-[44px] sm:py-[30px]"
              style={{
                background: "linear-gradient(110deg, #C9F0E0 0%, #A6E3CF 100%)",
                color: "#0A5C2B",
              }}
              aria-label="1 of 4"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-[70px] right-[120px] h-[260px] w-[260px] rounded-full bg-white/25"
              />
              <div className="relative z-10 max-w-[65%] sm:max-w-[560px]">
                <span className="mb-2.5 inline-flex h-[26px] items-center gap-1.5 rounded-full bg-white/60 px-2.5 text-[11px] font-black uppercase tracking-[0.06em]">
                  <CrownIcon className="h-3.5 w-3.5" />
                  FactsScan Pro
                </span>
                <h1 className="text-[clamp(1.5rem,3vw,2.3rem)] font-black uppercase leading-[1.05] tracking-[-0.01em]">
                  Eat smarter with Pro
                </h1>
                <p className="mt-2 text-[0.86rem] font-bold opacity-90 sm:text-[1.02rem]">
                  Unlock better alternatives, full ingredient insights and scores made for you.
                </p>
                <Link
                  href="/#pro"
                  className="mt-4 inline-flex h-[40px] items-center gap-2 rounded-xl bg-[#14261B] px-4 text-[13.5px] font-extrabold text-white transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(0,0,0,0.2)] sm:mt-[18px] sm:h-[46px] sm:px-5 sm:text-[15px]"
                >
                  <span>Get Pro at ₹30</span>
                  <ChevronRightIcon className="h-4 w-4" />
                </Link>
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-2 top-0 flex items-end sm:right-11"
              >
                <img
                  src="/images/51jz+l8ve3L._SL1080_.jpg"
                  alt=""
                  className="mb-3 h-[96px] w-auto -rotate-6 object-contain mix-blend-multiply transition-transform duration-500 group-hover:-translate-y-1 group-hover:-rotate-2 sm:mb-[18px] sm:h-[170px]"
                />
                <img
                  src="/images/61rrIhK0vNL._SL1500_.jpg"
                  alt=""
                  className="-ml-[34px] mb-[18px] hidden h-[140px] w-auto rotate-8 object-contain mix-blend-multiply transition-transform duration-500 sm:block"
                />
              </div>
            </div>

            {/* Slide 2: High Protein Picks */}
            <div
              className="group relative flex min-h-[180px] w-full flex-none snap-start items-center overflow-hidden rounded-[24px] px-5 py-[22px] sm:min-h-[210px] sm:px-[44px] sm:py-[30px]"
              style={{
                background: "linear-gradient(110deg, #FFE9B8 0%, #FFD48A 100%)",
                color: "#7A4A00",
              }}
              aria-label="2 of 4"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-[70px] right-[120px] h-[260px] w-[260px] rounded-full bg-white/25"
              />
              <div className="relative z-10 max-w-[65%] sm:max-w-[560px]">
                <span className="mb-2.5 inline-flex h-[26px] items-center gap-1.5 rounded-full bg-white/60 px-2.5 text-[11px] font-black uppercase tracking-[0.06em]">
                  <DumbbellIcon className="h-3.5 w-3.5" />
                  Collection
                </span>
                <h2 className="text-[clamp(1.5rem,3vw,2.3rem)] font-black uppercase leading-[1.05] tracking-[-0.01em]">
                  High protein picks
                </h2>
                <p className="mt-2 text-[0.86rem] font-bold opacity-90 sm:text-[1.02rem]">
                  Bars, spreads and snacks graded A or B. No paid rankings, ever.
                </p>
                <button
                  type="button"
                  onClick={onExploreHighProtein}
                  className="mt-4 inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-[#14261B] px-4 text-[13.5px] font-extrabold text-white transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(0,0,0,0.2)] sm:mt-[18px] sm:h-[46px] sm:px-5 sm:text-[15px]"
                >
                  <span>Explore picks</span>
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-2 top-0 flex items-end sm:right-11"
              >
                <img
                  src="/images/61b+Op2zquL._SL1080_.jpg"
                  alt=""
                  className="mb-3 h-[96px] w-auto -rotate-6 object-contain mix-blend-multiply transition-transform duration-500 group-hover:-translate-y-1 group-hover:-rotate-2 sm:mb-[18px] sm:h-[170px]"
                />
                <img
                  src="/images/51jz+l8ve3L._SL1080_.jpg"
                  alt=""
                  className="-ml-[34px] mb-[18px] hidden h-[140px] w-auto rotate-8 object-contain mix-blend-multiply transition-transform duration-500 sm:block"
                />
              </div>
            </div>

            {/* Slide 3: Sponsored Saffola Oats */}
            <div
              className="group relative flex min-h-[180px] w-full flex-none snap-start items-center overflow-hidden rounded-[24px] px-5 py-[22px] sm:min-h-[210px] sm:px-[44px] sm:py-[30px]"
              style={{
                background: "linear-gradient(110deg, #CDEFF3 0%, #9FDCE6 100%)",
                color: "#0E5A66",
              }}
              aria-label="3 of 4"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-[70px] right-[120px] h-[260px] w-[260px] rounded-full bg-white/25"
              />
              <div className="relative z-10 max-w-[65%] sm:max-w-[560px]">
                <span className="mb-2.5 inline-flex h-[26px] items-center gap-1.5 rounded-full bg-white/60 px-2.5 text-[11px] font-black uppercase tracking-[0.06em]">
                  <MegaphoneIcon className="h-3.5 w-3.5" />
                  Sponsored
                </span>
                <h2 className="text-[clamp(1.5rem,3vw,2.3rem)] font-black uppercase leading-[1.05] tracking-[-0.01em]">
                  {oatsProduct?.name ?? "Rolled Oats 1kg"}
                </h2>
                <p className="mt-2 text-[0.86rem] font-bold opacity-90 sm:text-[1.02rem]">
                  Grade A breakfast, {oatsProduct?.score ?? 88}/100. Sponsored slots are open to A and B grade products only.
                </p>
                {oatsProduct && (
                  <button
                    type="button"
                    onClick={() => onSelectProduct(oatsProduct)}
                    className="mt-4 inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-[#14261B] px-4 text-[13.5px] font-extrabold text-white transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(0,0,0,0.2)] sm:mt-[18px] sm:h-[46px] sm:px-5 sm:text-[15px]"
                  >
                    <span>View product</span>
                    <ChevronRightIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-2 top-0 flex items-end sm:right-11"
              >
                <img
                  src="/images/categories/ab241d87-da5b-4830-b38f-1a6cd30d0d41.webp"
                  alt=""
                  className="mb-3 h-[96px] w-auto rounded-[24px] object-contain mix-blend-multiply transition-transform duration-500 group-hover:-translate-y-1 sm:mb-[15px] sm:h-[180px]"
                />
              </div>
            </div>

            {/* Slide 4: Scan any pack */}
            <div
              className="group relative flex min-h-[180px] w-full flex-none snap-start items-center overflow-hidden rounded-[24px] px-5 py-[22px] sm:min-h-[210px] sm:px-[44px] sm:py-[30px]"
              style={{
                background: "linear-gradient(110deg, #E6DCFF 0%, #CDBDFB 100%)",
                color: "#43237A",
              }}
              aria-label="4 of 4"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-[70px] right-[120px] h-[260px] w-[260px] rounded-full bg-white/25"
              />
              <div className="relative z-10 max-w-[65%] sm:max-w-[560px]">
                <span className="mb-2.5 inline-flex h-[26px] items-center gap-1.5 rounded-full bg-white/60 px-2.5 text-[11px] font-black uppercase tracking-[0.06em]">
                  <ScanLineIcon className="h-3.5 w-3.5" />
                  New on FactsScan
                </span>
                <h2 className="text-[clamp(1.5rem,3vw,2.3rem)] font-black uppercase leading-[1.05] tracking-[-0.01em]">
                  Scan any pack
                </h2>
                <p className="mt-2 text-[0.86rem] font-bold opacity-90 sm:text-[1.02rem]">
                  Point your camera at a label and get its grade in seconds. Free on Android and iOS.
                </p>
                <button
                  type="button"
                  onClick={onScrollToApp}
                  className="mt-4 inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-[#14261B] px-4 text-[13.5px] font-extrabold text-white transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(0,0,0,0.2)] sm:mt-[18px] sm:h-[46px] sm:px-5 sm:text-[15px]"
                >
                  <span>Get the app</span>
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-2 top-0 flex items-end sm:right-11"
              >
                <img
                  src="/images/categories/image.png"
                  alt=""
                  className="mb-3 h-[96px] w-auto rounded-[24px] object-contain mix-blend-multiply transition-transform duration-500 group-hover:-translate-y-1 sm:mb-[15px] sm:h-[180px]"
                />
              </div>
            </div>
          </div>

          {/* Dots */}
          <div className="mt-2.5 flex justify-center gap-1.5">
            {[0, 1, 2, 3].map((idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Go to promotion ${idx + 1}`}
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
        <div className="mt-7">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-[1.08rem] font-extrabold tracking-[-0.01em] text-[#14261B] sm:text-[20px]">
              Browse by category
            </h2>
            <div className="hidden gap-2 md:flex">
              <button
                type="button"
                onClick={() => scrollStrip(-1)}
                disabled={!canScrollLeft}
                aria-label="Scroll categories left"
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#DCE5DF] bg-white text-[#14261B] transition hover:bg-[#E8F5EC] disabled:cursor-default disabled:opacity-35 disabled:hover:bg-white"
              >
                <ChevronLeftIcon className="h-[18px] w-[18px]" />
              </button>
              <button
                type="button"
                onClick={() => scrollStrip(1)}
                disabled={!canScrollRight}
                aria-label="Scroll categories right"
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#DCE5DF] bg-white text-[#14261B] transition hover:bg-[#E8F5EC] disabled:cursor-default disabled:opacity-35 disabled:hover:bg-white"
              >
                <ChevronRightIcon className="h-[18px] w-[18px]" />
              </button>
            </div>
          </div>

          <div
            ref={stripRef}
            onScroll={updateStripArrows}
            role="tablist"
            aria-label="Categories"
            className="grid auto-cols-[92px] grid-flow-col gap-2.5 overflow-x-auto scroll-smooth px-1 pb-2.5 pt-1 [scroll-padding-left:4px] [scroll-snap-type:x_proximity] [scrollbar-width:none] sm:auto-cols-[128px] sm:gap-3.5 [&::-webkit-scrollbar]:hidden"
          >
            {categoryCounts.map((item) => {
              const cat = item.category as Exclude<StoreCategory, "All">;
              const visual = CATEGORY_VISUALS[cat];
              const isSelected = selectedCategory === item.category;

              return (
                <button
                  key={item.category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() =>
                    onSelectCategory(isSelected ? "All" : item.category)
                  }
                  className="group flex cursor-pointer snap-start flex-col items-center gap-2 bg-transparent p-0 text-center text-[#14261B]"
                >
                  <span
                    className={`relative grid h-[92px] w-[92px] place-items-center overflow-hidden rounded-[14px] bg-[#F3F5F4] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_12px_24px_rgba(10,92,43,0.13)] sm:h-[128px] sm:w-[128px] sm:rounded-[18px] ${isSelected
                        ? "ring-[2.5px] ring-[#007A37]"
                        : "ring-1 ring-inset ring-[#14261B]/5"
                      }`}
                  >
                    {visual.kind === "single" ? (
                      <img
                        src={visual.src}
                        alt={item.category}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <span className="relative block h-full w-full">
                        <img
                          src={visual.srcs[0]}
                          alt={item.category}
                          className="absolute left-[2%] top-[6%] h-[82%] w-auto max-w-[62%] -rotate-6 object-contain mix-blend-multiply transition-transform duration-300 group-hover:rotate-0"
                          loading="lazy"
                        />
                        <img
                          src={visual.srcs[1]}
                          alt=""
                          className="absolute bottom-[4%] right-[2%] h-[80%] w-auto max-w-[56%] rotate-[5deg] object-contain mix-blend-multiply transition-transform duration-300 group-hover:rotate-0"
                          loading="lazy"
                        />
                      </span>
                    )}
                  </span>
                  <b
                    className={`line-clamp-2 max-w-[92px] text-[0.8rem] font-extrabold leading-[1.25] sm:max-w-[128px] sm:text-[14.72px] ${isSelected ? "text-[#007A37]" : "text-[#14261B]"
                      }`}
                  >
                    {item.category}
                  </b>
                  <small className="-mt-[5px] text-[12.16px] font-bold text-[#4A5E52]">
                    {item.count} {item.count === 1 ? "item" : "items"}
                  </small>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

