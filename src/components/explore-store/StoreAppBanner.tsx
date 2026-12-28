"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import {
  ArrowLeftRightIcon,
  ArrowUpRightIcon,
  ChartBarsIcon,
  CircleCheckIcon,
  FileSearchIcon,
  LeafIcon,
  ScanBarcodeIcon,
  ScanLineIcon,
} from "./StoreIcons";

const PhoneScanner3D = dynamic(() => import("./PhoneScanner3D"), {
  ssr: false,
  loading: () => (
    <div className="h-[230px] w-full animate-pulse rounded-2xl bg-[#EAF3ED]" />
  ),
});

const STEPS = [
  {
    num: "01",
    title: "Scan the pack",
    subtitle: "A barcode or an ingredient label",
    Icon: ScanBarcodeIcon,
  },
  {
    num: "02",
    title: "See the whole picture",
    subtitle: "Grades, ingredients & additives",
    Icon: FileSearchIcon,
  },
  {
    num: "03",
    title: "Choose with confidence",
    subtitle: "Discover healthier alternatives",
    Icon: ArrowLeftRightIcon,
  },
] as const;

const SCAN_PHASES = [
  "Scanning barcode or label…",
  "Reading nutrition & additives…",
  "Checking hidden sugars & oils…",
] as const;

export default function StoreAppBanner() {
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhaseIdx((i) => (i + 1) % SCAN_PHASES.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="app-band"
      className="mx-auto mb-8 mt-7 max-w-[1248px] px-4 sm:mb-10 sm:mt-10 sm:px-6 lg:mb-14"
      aria-labelledby="abTitle"
    >
      <div
        className="relative overflow-hidden rounded-[28px] shadow-[0_24px_60px_rgba(6,57,28,0.18)]"
        style={{
          background:
            "radial-gradient(60% 90% at 74% 45%, rgba(190,242,100,0.14) 0%, transparent 65%), linear-gradient(135deg, #06391C 0%, #0A5C2B 52%, #0D6E36 100%)",
        }}
      >
        <div className="grid grid-cols-1 items-center gap-6 px-4 pb-5 pt-6 sm:gap-8 sm:px-7 sm:pb-7 sm:pt-8 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:px-12 lg:pb-10 lg:pt-12">
          {/* Left Copy */}
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.12em] text-white/90">
              <span className="h-2 w-2 rounded-full bg-[#BEF264] shadow-[0_0_10px_#BEF264]" />
              YOUR POCKET FOOD GUIDE
            </span>

            <h2
              id="abTitle"
              className="mt-4 text-[1.7rem] font-black leading-[1.08] tracking-[-0.025em] text-white min-[375px]:text-[1.9rem] sm:text-[2.65rem]"
            >
              Can&apos;t find your product?
              <br />
              <em className="not-italic text-[#C8F542]">
                Scan it in the app.
              </em>
            </h2>

            <p className="mt-3 max-w-[470px] text-[14.5px] font-medium min-[375px]:mt-4 min-[375px]:text-[15px] leading-[1.6] text-white/80 sm:text-[15.5px]">
              Turn the pack around. We&apos;ll turn the label into answers.
              Discover food grades, ingredients and better choices with
              FactsScan.
            </p>

            {/* Store Badges */}
            <div
              className="mt-5 flex flex-wrap items-center gap-3 sm:mt-7 sm:max-w-[400px]"
              aria-label="Download FactsScan"
            >
              <a
                href="https://apps.apple.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[50px] min-w-[168px] flex-1 whitespace-nowrap items-center justify-center gap-3 rounded-xl border border-white/15 bg-[#09150E] px-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:border-white/30 hover:bg-[#0D1E14]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                </svg>
                <span className="leading-tight">
                  <small className="block text-[10px] font-medium text-white/75">
                    Download on the
                  </small>
                  <strong className="block text-[14px] font-extrabold">
                    App Store
                  </strong>
                </span>
              </a>

              <a
                href="https://play.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[50px] min-w-[168px] flex-1 whitespace-nowrap items-center justify-center gap-3 rounded-xl border border-white/15 bg-[#09150E] px-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:border-white/30 hover:bg-[#0D1E14]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.802 8.99l-2.303 2.303-8.635-8.635z" />
                </svg>
                <span className="leading-tight">
                  <small className="block text-[10px] font-medium text-white/75">
                    GET IT ON
                  </small>
                  <strong className="block text-[14px] font-extrabold">
                    Google Play
                  </strong>
                </span>
              </a>
            </div>

            <ul className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] font-semibold text-white/75">
              <li className="inline-flex items-center gap-1.5">
                <CircleCheckIcon className="h-4 w-4 flex-none text-[#BEF264]" />
                Free to download
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CircleCheckIcon className="h-4 w-4 flex-none text-[#BEF264]" />
                Made for the way India eats
              </li>
            </ul>
          </div>

          {/* Right iPhone 17 Pro Max Mockup + 3D Scanner */}
          <div
            className="relative flex w-full flex-col items-center justify-center py-2 lg:min-h-[550px] lg:py-0"
            aria-hidden="true"
          >
            {/* Orbit rings */}
            <div className="pointer-events-none absolute h-[360px] w-[360px] rounded-full border border-dashed border-white/15 sm:h-[430px] sm:w-[430px]" />
            <div className="pointer-events-none absolute h-[450px] w-[450px] rounded-full border border-white/10 sm:h-[520px] sm:w-[520px]" />

            {/* Sparkles */}
            <span className="pointer-events-none absolute right-6 top-8 text-xl text-[#C8F542] sm:right-12">
              ✦
            </span>
            <span className="pointer-events-none absolute bottom-14 left-6 text-base text-[#C8F542]/80 sm:left-10">
              ✦
            </span>

            {/* iPhone 17 Pro Max Titanium Chassis */}
            <div className="relative z-10 w-[min(274px,calc(100%-28px))] rotate-[4deg] rounded-[46px] bg-gradient-to-b from-[#4B4F54] via-[#1E2022] to-[#34383C] p-[3px] shadow-[0_36px_74px_rgba(0,0,0,0.48)] sm:w-[306px]">
              {/* Side Buttons (Volume + Action on left, Power on right) */}
              <span className="absolute -left-[3px] top-[96px] h-6 w-[3px] rounded-l-sm bg-[#4B4F54]" />
              <span className="absolute -left-[3px] top-[132px] h-10 w-[3px] rounded-l-sm bg-[#4B4F54]" />
              <span className="absolute -left-[3px] top-[180px] h-10 w-[3px] rounded-l-sm bg-[#4B4F54]" />
              <span className="absolute -right-[3px] top-[146px] h-14 w-[3px] rounded-r-sm bg-[#4B4F54]" />

              {/* Ultra-thin Inner Black Bezel */}
              <div className="rounded-[43px] bg-[#0B0D0C] p-[5px]">
                {/* OLED Screen */}
                <div className="relative flex flex-col rounded-[38px] bg-white px-3.5 pb-2.5 pt-2.5">
                  {/* Status Bar + Dynamic Island */}
                  <div className="relative flex items-center justify-between px-2 text-[10.5px] font-extrabold text-[#14261B]">
                    <span>9:41</span>
                    {/* Dynamic Island */}
                    <div className="flex h-[20px] w-[78px] items-center justify-end rounded-full bg-[#0B0D0C] px-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#192420] ring-1 ring-white/10" />
                    </div>
                    <span className="flex items-center gap-1 text-[10px]">
                      <span>5G</span>
                      <span>100%</span>
                    </span>
                  </div>

                  {/* App Header */}
                  <div className="mt-3 flex items-center justify-between px-1 text-[15px] font-black text-[#14261B]">
                    <span>FactsScan</span>
                    <span className="text-[11px] tracking-widest text-[#4A5E52]">
                      •••
                    </span>
                  </div>

                  {/* 3D Scanner Viewport */}
                  <div className="mt-2.5 rounded-2xl bg-[#F4F8F5] p-2.5">
                    <div className="mb-1.5 flex min-w-0 items-center justify-center gap-1.5 text-[9px] font-black uppercase tracking-[0.06em] text-[#00843A] min-[375px]:text-[9.5px]">
                      <span className="h-1.5 w-1.5 flex-none animate-pulse rounded-full bg-[#00A651]" />
                      <span className="truncate">{SCAN_PHASES[phaseIdx]}</span>
                    </div>

                    <PhoneScanner3D />
                  </div>

                  <div className="mt-3.5 text-center">
                    <b className="block text-[12px] font-black text-[#14261B] min-[375px]:text-[13px]">
                      A little scan. A lot of clarity.
                    </b>
                    <span className="block text-[10px] font-semibold text-[#4A5E52]">
                      Know what goes into your food.
                    </span>
                  </div>

                  {/* Shutter Button */}
                  <div className="mt-3 flex flex-col items-center">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-[#00A651] text-white shadow-[0_6px_14px_rgba(0,166,81,0.38)]">
                      <ScanLineIcon className="h-5 w-5" />
                    </span>
                    <small className="mt-1 text-[8.5px] font-bold text-[#4A5E52]">
                      Scan &amp; discover
                    </small>
                  </div>

                  {/* iOS Home Indicator */}
                  <div className="mx-auto mt-3 h-1 w-24 rounded-full bg-[#14261B]/20" />
                </div>
              </div>
            </div>

            {/* Floating Grade Card */}
            <div className="absolute -left-2 top-10 z-20 hidden -rotate-[6deg] rounded-2xl border border-white/80 bg-white p-4 shadow-[0_20px_40px_rgba(0,0,0,0.24)] md:block">
              <span className="flex items-center gap-1.5 text-[10px] font-black tracking-[0.06em] text-[#00843A]">
                <ChartBarsIcon className="h-3.5 w-3.5" />
                KNOW YOUR FOOD
              </span>
              <b className="mt-1 block text-[14px] font-black text-[#14261B]">
                One simple food grade.
              </b>
              <div className="mt-2 flex gap-1.5 text-[12px] font-black text-white">
                <span className="grid h-7 w-7 place-items-center rounded-md bg-[#00A651]">
                  A
                </span>
                <span className="grid h-7 w-7 place-items-center rounded-md bg-[#7CC243]">
                  B
                </span>
                <span className="grid h-7 w-7 place-items-center rounded-md bg-[#E6B800]">
                  C
                </span>
                <span className="grid h-7 w-7 place-items-center rounded-md bg-[#F58220]">
                  D
                </span>
                <span className="grid h-7 w-7 place-items-center rounded-md bg-[#E3262B]">
                  E
                </span>
              </div>
              <small className="mt-2 block text-[10px] font-semibold text-[#4A5E52]">
                From the label. For you.
              </small>
            </div>

            {/* Floating Swap Card */}
            <div className="absolute -right-2 bottom-10 z-20 hidden rotate-[4deg] items-center gap-3 rounded-2xl border border-white/80 bg-white p-4 shadow-[0_20px_40px_rgba(0,0,0,0.24)] md:flex">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#EBF7EF] text-[#00843A]">
                <LeafIcon className="h-5 w-5" />
              </span>
              <div>
                <b className="block text-[13px] font-black leading-tight text-[#14261B]">
                  Small scan.
                  <br />
                  Smarter swaps.
                </b>
                <small className="text-[10px] font-semibold text-[#4A5E52]">
                  Find a better pick for you
                </small>
              </div>
              <ArrowUpRightIcon className="h-4 w-4 text-[#00843A]" />
            </div>

            <span className="mt-3.5 text-center text-[11.5px] font-semibold text-white/45">
              A peek inside the FactsScan app
            </span>
          </div>
        </div>

        {/* Bottom 3-Step Strip */}
        <div
          className="grid grid-cols-1 divide-y divide-white/10 border-t border-white/10 bg-black/20 lg:grid-cols-3 lg:divide-x lg:divide-y-0"
          aria-label="How FactsScan works"
        >
          {STEPS.map(({ num, title, subtitle, Icon }) => (
            <div
              key={num}
              className="flex items-center gap-3 px-4 py-3 min-[375px]:gap-3.5 sm:px-6 sm:py-4 lg:px-8 lg:py-5"
            >
              <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-white/10 text-[#C8F542]">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <b className="block text-[13.5px] font-extrabold leading-snug text-white min-[375px]:text-[14px]">
                  {title}
                </b>
                <span className="block text-[12px] font-medium leading-snug text-white/70 min-[375px]:text-[12.5px]">
                  {subtitle}
                </span>
              </div>
              <span className="flex-none self-start pt-0.5 text-[12px] font-black text-white/35">
                {num}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
