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

  const activeSlideRef = useRef(0);

  useEffect(() => {
    activeSlideRef.current = activeSlide;
  }, [activeSlide]);

  const slideCount = 4;

  const categoryCounts = useMemo(
    () => getCategoryCounts().filter((item) => item.category !== "All"),
    []
  );

  const oatsProduct = useMemo(() => getProductById("rolled-oats-1kg"), []);

  const goToSlide = useCallback((index: number, behavior: ScrollBehavior = "smooth") => {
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
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      goToSlide(activeSlideRef.current + 1);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused, activeSlide, goToSlide]);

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
  }, [goToSlide]);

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
            {/* Slide 1: FactsScan Pro */}
            <div
              className="group relative grid min-h-[156px] w-full flex-none snap-start grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-2 overflow-hidden rounded-2xl px-4 pb-3 pt-4 min-[380px]:gap-x-3 min-[380px]:gap-y-2.5 min-[380px]:px-5 min-[380px]:pb-3.5 min-[380px]:pt-4 min-[500px]:min-h-[192px] min-[500px]:grid-rows-[auto_auto] min-[500px]:gap-x-4 min-[500px]:gap-y-3.5 min-[500px]:px-6 min-[500px]:py-5 sm:min-h-[210px] sm:gap-x-5 sm:gap-y-4 sm:rounded-[24px] sm:px-7 sm:py-6 md:min-h-[224px] md:gap-x-6 md:px-9 md:py-7 lg:min-h-[240px] lg:gap-x-8 lg:gap-y-[18px] lg:px-9 lg:py-8"
              style={{
                background: "linear-gradient(110deg, #C9F0E0 0%, #A6E3CF 100%)",
                color: "#0A5C2B",
              }}
              aria-label="1 of 4"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 -right-8 h-[140px] w-[140px] rounded-full bg-white/25 min-[500px]:bottom-auto min-[500px]:right-4 min-[500px]:-top-14 min-[500px]:h-[190px] min-[500px]:w-[190px] sm:-top-16 sm:right-6 sm:h-[210px] sm:w-[210px] md:right-14 md:h-[240px] md:w-[240px] lg:-top-[70px] lg:right-[110px] lg:h-[270px] lg:w-[270px]"
              />
              <div className="relative z-10 col-[1/span_2] row-start-1 min-w-0 max-w-[680px] min-[500px]:col-[1/2] min-[500px]:self-end">
                <span className="mb-2 inline-flex h-[24px] items-center gap-1.5 rounded-full bg-white/60 px-2.5 text-[10px] font-black uppercase tracking-[0.06em] sm:mb-2.5 sm:h-[26px] sm:text-[11px]">
                  <CrownIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  FactsScan Pro
                </span>
                <h1 className="text-balance text-[clamp(1.125rem,3.3vw,2.3rem)] font-black uppercase leading-[1.06] tracking-[-0.015em]">
                  Eat smarter with Pro
                </h1>
                <p className="mt-1.5 max-w-[60ch] text-[12.5px] font-bold leading-[1.4] opacity-90 min-[380px]:text-[13px] sm:mt-2 sm:text-[14.5px] sm:leading-[1.45] lg:text-[16px]">
                  Unlock better alternatives, full ingredient insights and scores made for you.
                </p>
              </div>
              <Link
                href="/#pro"
                className="relative z-10 col-start-1 row-start-2 inline-flex h-[38px] shrink-0 items-center gap-1.5 self-center justify-self-start whitespace-nowrap rounded-xl bg-[#14261B] px-3.5 text-[12.5px] font-extrabold text-white transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(0,0,0,0.2)] min-[380px]:h-[40px] min-[380px]:px-4 min-[380px]:text-[13px] min-[500px]:self-start sm:h-[42px] sm:gap-2 sm:px-5 sm:text-[14px] lg:h-[46px] lg:text-[15px]"
              >
                <span>Get Pro at ₹30</span>
                <ChevronRightIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Link>
              <div
                aria-hidden="true"
                className="pointer-events-none relative col-start-2 row-start-2 h-[96px] w-[104px] shrink-0 self-end justify-self-end min-[380px]:h-[108px] min-[380px]:w-[126px] min-[440px]:h-[118px] min-[440px]:w-[146px] min-[500px]:row-[1/span_2] min-[500px]:h-[144px] min-[500px]:w-[152px] min-[500px]:self-center sm:h-[156px] sm:w-[170px] md:h-[172px] md:w-[216px] lg:h-[192px] lg:w-[260px]"
              >
                <img
                  src="/images/51jz+l8ve3L._SL1080_.jpg"
                  alt=""
                  draggable={false}
                  className="absolute bottom-0 left-[34%] h-[104%] w-auto max-w-none -translate-x-1/2 -rotate-6 object-contain mix-blend-multiply transition-transform duration-500 group-hover:-translate-y-1 group-hover:-rotate-2 sm:h-[108%]"
                />
                <img
                  src="/images/61rrIhK0vNL._SL1500_.jpg"
                  alt=""
                  draggable={false}
                  className="absolute bottom-0 left-[68%] h-[88%] w-auto max-w-none -translate-x-1/2 rotate-[8deg] object-contain mix-blend-multiply transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:rotate-[4deg] sm:h-[90%]"
                />
              </div>
            </div>

            {/* Slide 2: High Protein Picks */}
            <div
              className="group relative grid min-h-[156px] w-full flex-none snap-start grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-2 overflow-hidden rounded-2xl px-4 pb-3 pt-4 min-[380px]:gap-x-3 min-[380px]:gap-y-2.5 min-[380px]:px-5 min-[380px]:pb-3.5 min-[380px]:pt-4 min-[500px]:min-h-[192px] min-[500px]:grid-rows-[auto_auto] min-[500px]:gap-x-4 min-[500px]:gap-y-3.5 min-[500px]:px-6 min-[500px]:py-5 sm:min-h-[210px] sm:gap-x-5 sm:gap-y-4 sm:rounded-[24px] sm:px-7 sm:py-6 md:min-h-[224px] md:gap-x-6 md:px-9 md:py-7 lg:min-h-[240px] lg:gap-x-8 lg:gap-y-[18px] lg:px-9 lg:py-8"
              style={{
                background: "linear-gradient(110deg, #FFE9B8 0%, #FFD48A 100%)",
                color: "#7A4A00",
              }}
              aria-label="2 of 4"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 -right-8 h-[140px] w-[140px] rounded-full bg-white/25 min-[500px]:bottom-auto min-[500px]:right-4 min-[500px]:-top-14 min-[500px]:h-[190px] min-[500px]:w-[190px] sm:-top-16 sm:right-6 sm:h-[210px] sm:w-[210px] md:right-14 md:h-[240px] md:w-[240px] lg:-top-[70px] lg:right-[110px] lg:h-[270px] lg:w-[270px]"
              />
              <div className="relative z-10 col-[1/span_2] row-start-1 min-w-0 max-w-[680px] min-[500px]:col-[1/2] min-[500px]:self-end">
                <span className="mb-2 inline-flex h-[24px] items-center gap-1.5 rounded-full bg-white/60 px-2.5 text-[10px] font-black uppercase tracking-[0.06em] sm:mb-2.5 sm:h-[26px] sm:text-[11px]">
                  <DumbbellIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  Collection
                </span>
                <h2 className="text-balance text-[clamp(1.125rem,3.3vw,2.3rem)] font-black uppercase leading-[1.06] tracking-[-0.015em]">
                  High protein picks
                </h2>
                <p className="mt-1.5 max-w-[60ch] text-[12.5px] font-bold leading-[1.4] opacity-90 min-[380px]:text-[13px] sm:mt-2 sm:text-[14.5px] sm:leading-[1.45] lg:text-[16px]">
                  Bars, spreads and snacks graded A or B. No paid rankings, ever.
                </p>
              </div>
              <button
                type="button"
                onClick={onExploreHighProtein}
                className="relative z-10 col-start-1 row-start-2 inline-flex h-[38px] shrink-0 cursor-pointer items-center gap-1.5 self-center justify-self-start whitespace-nowrap rounded-xl bg-[#14261B] px-3.5 text-[12.5px] font-extrabold text-white transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(0,0,0,0.2)] min-[380px]:h-[40px] min-[380px]:px-4 min-[380px]:text-[13px] min-[500px]:self-start sm:h-[42px] sm:gap-2 sm:px-5 sm:text-[14px] lg:h-[46px] lg:text-[15px]"
              >
                <span>Explore picks</span>
                <ChevronRightIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
              <div
                aria-hidden="true"
                className="pointer-events-none relative col-start-2 row-start-2 h-[96px] w-[104px] shrink-0 self-end justify-self-end min-[380px]:h-[108px] min-[380px]:w-[126px] min-[440px]:h-[118px] min-[440px]:w-[146px] min-[500px]:row-[1/span_2] min-[500px]:h-[144px] min-[500px]:w-[152px] min-[500px]:self-center sm:h-[156px] sm:w-[170px] md:h-[172px] md:w-[216px] lg:h-[192px] lg:w-[260px]"
              >
                <img
                  src="/images/61b+Op2zquL._SL1080_.jpg"
                  alt=""
                  draggable={false}
                  className="absolute bottom-0.5 left-[32%] h-[86%] w-auto max-w-none -translate-x-1/2 -rotate-6 object-contain mix-blend-multiply transition-transform duration-500 group-hover:-translate-y-1 group-hover:-rotate-2 min-[500px]:bottom-1 min-[500px]:left-[34%] sm:h-[92%]"
                />
                <img
                  src="/images/51jz+l8ve3L._SL1080_.jpg"
                  alt=""
                  draggable={false}
                  className="absolute bottom-0 left-[76%] h-[88%] w-auto max-w-none -translate-x-1/2 rotate-[8deg] object-contain mix-blend-multiply transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:rotate-[4deg] min-[500px]:left-[74%] sm:h-[92%]"
                />
              </div>
            </div>

            {/* Slide 3: Sponsored Saffola Oats */}
            <div
              className="group relative grid min-h-[156px] w-full flex-none snap-start grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-2 overflow-hidden rounded-2xl px-4 pb-3 pt-4 min-[380px]:gap-x-3 min-[380px]:gap-y-2.5 min-[380px]:px-5 min-[380px]:pb-3.5 min-[380px]:pt-4 min-[500px]:min-h-[192px] min-[500px]:grid-rows-[auto_auto] min-[500px]:gap-x-4 min-[500px]:gap-y-3.5 min-[500px]:px-6 min-[500px]:py-5 sm:min-h-[210px] sm:gap-x-5 sm:gap-y-4 sm:rounded-[24px] sm:px-7 sm:py-6 md:min-h-[224px] md:gap-x-6 md:px-9 md:py-7 lg:min-h-[240px] lg:gap-x-8 lg:gap-y-[18px] lg:px-9 lg:py-8"
              style={{
                background: "linear-gradient(110deg, #CDEFF3 0%, #9FDCE6 100%)",
                color: "#0E5A66",
              }}
              aria-label="3 of 4"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 -right-8 h-[140px] w-[140px] rounded-full bg-white/25 min-[500px]:bottom-auto min-[500px]:right-4 min-[500px]:-top-14 min-[500px]:h-[190px] min-[500px]:w-[190px] sm:-top-16 sm:right-6 sm:h-[210px] sm:w-[210px] md:right-14 md:h-[240px] md:w-[240px] lg:-top-[70px] lg:right-[110px] lg:h-[270px] lg:w-[270px]"
              />
              <div className="relative z-10 col-[1/span_2] row-start-1 min-w-0 max-w-[680px] min-[500px]:col-[1/2] min-[500px]:self-end">
                <span className="mb-2 inline-flex h-[24px] items-center gap-1.5 rounded-full bg-white/60 px-2.5 text-[10px] font-black uppercase tracking-[0.06em] sm:mb-2.5 sm:h-[26px] sm:text-[11px]">
                  <MegaphoneIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  Sponsored
                </span>
                <h2 className="text-balance text-[clamp(1.125rem,3.3vw,2.3rem)] font-black uppercase leading-[1.06] tracking-[-0.015em]">
                  {oatsProduct?.name ?? "Rolled Oats 1kg"}
                </h2>
                <p className="mt-1.5 max-w-[60ch] text-[12.5px] font-bold leading-[1.4] opacity-90 min-[380px]:text-[13px] sm:mt-2 sm:text-[14.5px] sm:leading-[1.45] lg:text-[16px]">
                  Grade A breakfast, {oatsProduct?.score ?? 88}/100. Sponsored slots are open to A and B grade products only.
                </p>
              </div>
              {oatsProduct && (
                <button
                  type="button"
                  onClick={() => onSelectProduct(oatsProduct)}
                  className="relative z-10 col-start-1 row-start-2 inline-flex h-[38px] shrink-0 cursor-pointer items-center gap-1.5 self-center justify-self-start whitespace-nowrap rounded-xl bg-[#14261B] px-3.5 text-[12.5px] font-extrabold text-white transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(0,0,0,0.2)] min-[380px]:h-[40px] min-[380px]:px-4 min-[380px]:text-[13px] min-[500px]:self-start sm:h-[42px] sm:gap-2 sm:px-5 sm:text-[14px] lg:h-[46px] lg:text-[15px]"
                >
                  <span>View product</span>
                  <ChevronRightIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none relative col-start-2 row-start-2 flex h-[92px] w-[92px] shrink-0 items-center justify-center self-end justify-self-end min-[380px]:h-[104px] min-[380px]:w-[104px] min-[440px]:h-[114px] min-[440px]:w-[114px] min-[500px]:row-[1/span_2] min-[500px]:h-[144px] min-[500px]:w-[144px] min-[500px]:self-center sm:h-[156px] sm:w-[156px] md:h-[172px] md:w-[180px] lg:h-[192px] lg:w-[210px]"
              >
                <img
                  src="/images/categories/ab241d87-da5b-4830-b38f-1a6cd30d0d41.webp"
                  alt=""
                  draggable={false}
                  className="h-full w-full rounded-2xl object-contain mix-blend-multiply transition-transform duration-500 group-hover:-translate-y-1 sm:rounded-[24px]"
                />
              </div>
            </div>

            {/* Slide 4: Scan any pack */}
            <div
              className="group relative grid min-h-[156px] w-full flex-none snap-start grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-2 overflow-hidden rounded-2xl px-4 pb-3 pt-4 min-[380px]:gap-x-3 min-[380px]:gap-y-2.5 min-[380px]:px-5 min-[380px]:pb-3.5 min-[380px]:pt-4 min-[500px]:min-h-[192px] min-[500px]:grid-rows-[auto_auto] min-[500px]:gap-x-4 min-[500px]:gap-y-3.5 min-[500px]:px-6 min-[500px]:py-5 sm:min-h-[210px] sm:gap-x-5 sm:gap-y-4 sm:rounded-[24px] sm:px-7 sm:py-6 md:min-h-[224px] md:gap-x-6 md:px-9 md:py-7 lg:min-h-[240px] lg:gap-x-8 lg:gap-y-[18px] lg:px-9 lg:py-8"
              style={{
                background: "linear-gradient(110deg, #E6DCFF 0%, #CDBDFB 100%)",
                color: "#43237A",
              }}
              aria-label="4 of 4"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 -right-8 h-[140px] w-[140px] rounded-full bg-white/25 min-[500px]:bottom-auto min-[500px]:right-4 min-[500px]:-top-14 min-[500px]:h-[190px] min-[500px]:w-[190px] sm:-top-16 sm:right-6 sm:h-[210px] sm:w-[210px] md:right-14 md:h-[240px] md:w-[240px] lg:-top-[70px] lg:right-[110px] lg:h-[270px] lg:w-[270px]"
              />
              <div className="relative z-10 col-[1/span_2] row-start-1 min-w-0 max-w-[680px] min-[500px]:col-[1/2] min-[500px]:self-end">
                <span className="mb-2 inline-flex h-[24px] items-center gap-1.5 rounded-full bg-white/60 px-2.5 text-[10px] font-black uppercase tracking-[0.06em] sm:mb-2.5 sm:h-[26px] sm:text-[11px]">
                  <ScanLineIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  New on FactsScan
                </span>
                <h2 className="text-balance text-[clamp(1.125rem,3.3vw,2.3rem)] font-black uppercase leading-[1.06] tracking-[-0.015em]">
                  Scan any pack
                </h2>
                <p className="mt-1.5 max-w-[60ch] text-[12.5px] font-bold leading-[1.4] opacity-90 min-[380px]:text-[13px] sm:mt-2 sm:text-[14.5px] sm:leading-[1.45] lg:text-[16px]">
                  Point your camera at a label and get its grade in seconds. Free on Android and iOS.
                </p>
              </div>
              <button
                type="button"
                onClick={onScrollToApp}
                className="relative z-10 col-start-1 row-start-2 inline-flex h-[38px] shrink-0 cursor-pointer items-center gap-1.5 self-center justify-self-start whitespace-nowrap rounded-xl bg-[#14261B] px-3.5 text-[12.5px] font-extrabold text-white transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(0,0,0,0.2)] min-[380px]:h-[40px] min-[380px]:px-4 min-[380px]:text-[13px] min-[500px]:self-start sm:h-[42px] sm:gap-2 sm:px-5 sm:text-[14px] lg:h-[46px] lg:text-[15px]"
              >
                <span>Get the app</span>
                <ChevronRightIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
              <div
                aria-hidden="true"
                className="pointer-events-none relative col-start-2 row-start-2 flex h-[92px] w-[92px] shrink-0 items-center justify-center self-end justify-self-end min-[380px]:h-[104px] min-[380px]:w-[104px] min-[440px]:h-[114px] min-[440px]:w-[114px] min-[500px]:row-[1/span_2] min-[500px]:h-[144px] min-[500px]:w-[144px] min-[500px]:self-center sm:h-[156px] sm:w-[156px] md:h-[172px] md:w-[180px] lg:h-[192px] lg:w-[210px]"
              >
                <img
                  src="/images/categories/image.png"
                  alt=""
                  draggable={false}
                  className="h-full w-full rounded-2xl object-contain mix-blend-multiply transition-transform duration-500 group-hover:-translate-y-1 sm:rounded-[24px]"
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
              className={`absolute left-1 top-[50px] z-10 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[#DCE5DF] bg-white/95 text-[#14261B] shadow-[0_6px_18px_rgba(20,38,27,0.16)] backdrop-blur transition hover:bg-[#EAF7EF] sm:-left-5 sm:top-[68px] ${
                canScrollLeft ? "opacity-100" : "pointer-events-none opacity-0"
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
              className={`absolute right-1 top-[50px] z-10 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[#DCE5DF] bg-white/95 text-[#14261B] shadow-[0_6px_18px_rgba(20,38,27,0.16)] backdrop-blur transition hover:bg-[#EAF7EF] sm:-right-5 sm:top-[68px] ${
                canScrollRight ? "opacity-100" : "pointer-events-none opacity-0"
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
      </div>
    </section>
  );
}

