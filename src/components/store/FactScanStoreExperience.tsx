"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import SafeCanvas from "@/components/common/SafeCanvas";
import AisleScene from "./AisleScene";
import { HandHoldingPhone, ShoppingBasket } from "./HandPhoneAndBasket";
import { STORY_STEPS } from "./storeData";
import { PhoneScreenMode } from "./storeTextures";

interface SceneRigProps {
  progressRef: React.MutableRefObject<number>;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

function segmentProgress(p: number, start: number, end: number) {
  return Math.min(1, Math.max(0, (p - start) / (end - start)));
}

function StoreCameraAndProps({ progressRef }: SceneRigProps) {
  const { camera } = useThree();
  const targetLookAt = useMemo(() => new THREE.Vector3(0, 1.62, -8), []);
  const currentLookAt = useMemo(() => new THREE.Vector3(0, 1.62, -8), []);
  const desiredPos = useMemo(() => new THREE.Vector3(0, 1.68, 4.6), []);

  const [state, setState] = useState<{
    chocoHighlight: "none" | "mint" | "red";
    ragiHighlight: "none" | "mint" | "red";
    ragiTaken: boolean;
    phoneVisible: boolean;
    phoneMode: PhoneScreenMode;
    phoneShift: number;
    phoneEnter: number;
    basketEnter: number;
    basketDrop: number;
  }>({
    chocoHighlight: "none",
    ragiHighlight: "none",
    ragiTaken: false,
    phoneVisible: false,
    phoneMode: "scan-choco",
    phoneShift: 0,
    phoneEnter: 0,
    basketEnter: 0,
    basketDrop: 0,
  });

  const lastKeyRef = useRef("");

  useFrame(() => {
    const p = progressRef.current;

    // Camera choreography across scroll progress [0..1]
    if (p < 0.28) {
      // Walk from the store entrance straight down Aisle 7
      const t = segmentProgress(p, 0.02, 0.28);
      desiredPos.set(0, 1.68, lerp(4.6, -5.6, t));
      targetLookAt.set(0, 1.62, lerp(-8, -12, t));
    } else if (p < 0.4) {
      // Turn right toward the hero shelf (ChocoCream & Ragi Oat)
      const t = segmentProgress(p, 0.28, 0.4);
      desiredPos.set(lerp(0, 0.2, t), 1.66, lerp(-5.6, -6.58, t));
      targetLookAt.set(lerp(0, 2.2, t), 1.64, lerp(-12, -6.62, t));
    } else if (p < 0.52) {
      // Zoom in on ChocoCream Delight
      const t = segmentProgress(p, 0.4, 0.52);
      desiredPos.set(lerp(0.2, 0.62, t), 1.65, lerp(-6.58, -6.92, t));
      targetLookAt.set(2.2, 1.63, lerp(-6.62, -6.9, t));
    } else if (p < 0.65) {
      // Hold on ChocoCream Grade E, then begin panning right toward Ragi Oat
      const t = segmentProgress(p, 0.58, 0.65);
      desiredPos.set(0.62, 1.65, lerp(-6.92, -6.35, t));
      targetLookAt.set(2.2, 1.63, lerp(-6.9, -6.3, t));
    } else if (p < 0.78) {
      // Focus on Ragi Oat Crunch
      const t = segmentProgress(p, 0.65, 0.72);
      desiredPos.set(0.62, 1.65, lerp(-6.35, -6.12, t));
      targetLookAt.set(2.2, 1.63, lerp(-6.3, -6.12, t));
    } else {
      // Compare & Basket drop view: pull back slightly so ChocoCream, empty ₹30 slot, and full basket are all visible
      const t = segmentProgress(p, 0.78, 0.89);
      desiredPos.set(lerp(0.62, 0.08, t), 1.66, lerp(-6.12, -6.55, t));
      targetLookAt.set(2.2, lerp(1.63, 1.52, t), lerp(-6.12, -6.42, t));
    }

    camera.position.lerp(desiredPos, 0.14);
    currentLookAt.lerp(targetLookAt, 0.14);
    camera.lookAt(currentLookAt);

    // Keep the symmetrical aisle centered and adapt FOV for portrait/tablet screens
    const perspCam = camera as THREE.PerspectiveCamera;
    if (perspCam.isPerspectiveCamera) {
      perspCam.clearViewOffset();
      const aspect = perspCam.aspect || 1;
      const targetFov =
        aspect < 0.7
          ? 62
          : aspect < 1.0
            ? lerp(62, 52, (aspect - 0.7) / 0.3)
            : aspect < 1.35
              ? lerp(52, 42, (aspect - 1.0) / 0.35)
              : 42;
      if (Math.abs(perspCam.fov - targetFov) > 0.1) {
        perspCam.fov = targetFov;
        perspCam.updateProjectionMatrix();
      }
    }

    // Derive discrete + continuous prop states
    let chocoHighlight: "none" | "mint" | "red" = "none";
    let ragiHighlight: "none" | "mint" | "red" = "none";
    let ragiTaken = false;
    let phoneVisible = false;
    let phoneMode: PhoneScreenMode = "scan-choco";
    let phoneShift = 0;
    let phoneEnter = 0;
    let basketEnter = 0;
    let basketDrop = 0;

    if (p >= 0.39 && p < 0.52) {
      chocoHighlight = p < 0.43 ? "none" : "mint";
      phoneVisible = true;
      phoneMode = p < 0.43 ? "home" : "scan-choco";
      phoneEnter = segmentProgress(p, 0.39, 0.44);
      phoneShift = -0.3;
    } else if (p >= 0.52 && p < 0.65) {
      chocoHighlight = "red";
      phoneVisible = true;
      phoneMode = "result-choco";
      phoneEnter = 1;
      phoneShift = lerp(-0.3, 0.25, segmentProgress(p, 0.58, 0.65));
    } else if (p >= 0.65 && p < 0.78) {
      ragiHighlight = "mint";
      phoneVisible = true;
      phoneMode = p < 0.705 ? "scan-ragi" : "result-ragi";
      phoneEnter = 1;
      phoneShift = 0.2;
    } else if (p >= 0.78 && p < 0.89) {
      ragiHighlight = "mint";
      phoneVisible = true;
      phoneMode = "compare";
      phoneEnter = 1 - segmentProgress(p, 0.86, 0.89);
      phoneShift = 0.1;
    } else if (p >= 0.89) {
      ragiTaken = true;
      basketEnter = segmentProgress(p, 0.89, 0.92);
      basketDrop = segmentProgress(p, 0.9, 0.98);
    }

    // Throttle React state updates for smooth 60fps
    const quantizedKey = `${chocoHighlight}|${ragiHighlight}|${ragiTaken}|${phoneVisible}|${phoneMode}|${phoneShift.toFixed(
      2
    )}|${phoneEnter.toFixed(2)}|${basketEnter.toFixed(2)}|${basketDrop.toFixed(2)}`;

    if (quantizedKey !== lastKeyRef.current) {
      lastKeyRef.current = quantizedKey;
      setState({
        chocoHighlight,
        ragiHighlight,
        ragiTaken,
        phoneVisible,
        phoneMode,
        phoneShift,
        phoneEnter,
        basketEnter,
        basketDrop,
      });
    }
  });

  return (
    <>
      <color attach="background" args={["#FFFFFF"]} />
      <fog attach="fog" args={["#FFFFFF", 16, 38]} />
      <ambientLight intensity={1.85} />
      <hemisphereLight args={["#FFFFFF", "#FFFDF7", 0.9]} />
      <directionalLight position={[2, 6, 4]} intensity={0.65} />
      <directionalLight position={[-3, 5, -6]} intensity={0.45} />

      <AisleScene
        chocoHighlight={state.chocoHighlight}
        ragiHighlight={state.ragiHighlight}
        ragiTaken={state.ragiTaken}
      />

      <HandHoldingPhone
        visible={state.phoneVisible}
        screenMode={state.phoneMode}
        horizontalShift={state.phoneShift}
        enterProgress={state.phoneEnter}
      />

      <ShoppingBasket
        enterProgress={state.basketEnter}
        dropProgress={state.basketDrop}
      />
    </>
  );
}

export default function FactScanStoreExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(106);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const updateHeaderHeight = () => {
      const headerEl = document.querySelector("header");
      if (headerEl) {
        setHeaderHeight(Math.round(headerEl.getBoundingClientRect().height));
      }
    };

    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const headerEl = document.querySelector("header");
      const currentHeaderH = headerEl
        ? Math.round(headerEl.getBoundingClientRect().height)
        : 106;
      const viewportHeight = Math.max(1, window.innerHeight - currentHeaderH);
      const totalScrollable = rect.height - viewportHeight;
      if (totalScrollable <= 0) return;

      const raw = (currentHeaderH - rect.top) / totalScrollable;
      const clamped = Math.min(1, Math.max(0, raw));
      progressRef.current = clamped;
      setScrollProgress(clamped);
    };

    updateHeaderHeight();
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", updateHeaderHeight, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateHeaderHeight);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const activeStepIndex = useMemo(() => {
    if (scrollProgress < 0.14) return -1; // Hero
    if (scrollProgress < 0.28) return 0; // Step 1
    if (scrollProgress < 0.4) return 1; // Step 2
    if (scrollProgress < 0.52) return 2; // Step 3
    if (scrollProgress < 0.65) return 3; // Step 4
    if (scrollProgress < 0.78) return 4; // Step 5
    if (scrollProgress < 0.89) return 5; // Step 6
    return 6; // Done
  }, [scrollProgress]);

  const activeStep =
    activeStepIndex >= 0 ? STORY_STEPS.at(activeStepIndex) ?? null : null;
  const heroOpacity = Math.max(0, 1 - scrollProgress / 0.11);

  const handleSkipStory = () => {
    quoteRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleEnterStore = () => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const viewportHeight = Math.max(1, window.innerHeight - headerHeight);
    const totalScrollable = rect.height - viewportHeight;
    const targetY =
      window.scrollY + rect.top - headerHeight + totalScrollable * 0.16;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <>
      <section
        ref={containerRef}
        className="relative h-[520vh] w-full bg-[#FFFFFF] sm:h-[650vh]"
        aria-label="FactsScan 3D Supermarket Story"
      >
        <div
          className="sticky w-full overflow-hidden"
          style={{
            top: `${headerHeight}px`,
            height: `calc(100dvh - ${headerHeight}px)`,
          }}
        >
          {/* 3D Canvas */}
          {mounted && (
            <SafeCanvas
              fallback={
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src="/images/3d-fallback/store-aisle.webp"
                  alt=""
                  className="h-full w-full object-cover"
                />
              }
              camera={{ position: [0, 1.68, 7.4], fov: 42, near: 0.1, far: 50 }}
              gl={{ toneMapping: THREE.NoToneMapping }}
              dpr={[1, 1.75]}
              className="h-full w-full"
            >
              <StoreCameraAndProps progressRef={progressRef} />
            </SafeCanvas>
          )}

          {/* Subtle Decorative Green Corner Waves */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 z-10 h-28 w-full opacity-90 sm:h-36"
          >
            <path
              d="M0,175 C180,145 310,210 520,218 L0,220 Z"
              fill="#D1FAE5"
              fillOpacity="0.65"
            />
            <path
              d="M980,220 C1160,185 1290,115 1440,130 L1440,220 Z"
              fill="#BBF7D0"
              fillOpacity="0.7"
            />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 420 520"
            className="pointer-events-none absolute right-0 top-0 z-10 hidden h-[65%] w-auto opacity-65 lg:block"
          >
            <path
              d="M420,0 L420,520 C355,440 340,295 385,180 C405,120 390,45 420,0 Z"
              fill="#DCFCE7"
              fillOpacity="0.7"
            />
          </svg>

          {/* Top-Right Segmented Progress Bar & Skip Button */}
          <div className="pointer-events-auto absolute right-3 top-3 z-30 flex items-center gap-2.5 sm:right-10 sm:top-6 sm:gap-4">
            <div className="flex items-center gap-1">
              {[0, 1, 2, 3, 4].map((seg) => {
                const segStart = seg * 0.2;
                const segFill = Math.min(
                  1,
                  Math.max(0, (scrollProgress - segStart) / 0.2)
                );
                return (
                  <div
                    key={seg}
                    className="h-1.5 w-3.5 overflow-hidden rounded-full bg-[#E5E7EB] sm:w-6"
                  >
                    <div
                      className="h-full rounded-full bg-[#00A651] transition-[width] duration-100"
                      style={{ width: `${Math.round(segFill * 100)}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleSkipStory}
              className="rounded-full border border-[#006837]/30 bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold text-[#006837] shadow-sm transition hover:bg-[#F0FDF4] sm:px-5 sm:py-2 sm:text-xs"
            >
              Skip the Story
            </button>
          </div>

          {/* Hero Overlay (centered in the store entrance, fades out on scroll) */}
          {heroOpacity > 0.02 && (
            <div
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-3 pb-16 pt-12 sm:px-6 sm:pb-14 sm:pt-10"
              style={{ opacity: heroOpacity }}
            >
              <div className="pointer-events-auto max-h-full w-full max-w-[640px] space-y-3 overflow-y-auto rounded-2xl border border-white/90 bg-white/85 px-4 py-5 text-center shadow-[0_20px_50px_rgba(10,54,34,0.12)] backdrop-blur-md sm:space-y-5 sm:rounded-3xl sm:px-10 sm:py-9">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#00A651]/15 bg-[#EAF7EE] px-2.5 py-1 text-[11px] font-semibold text-[#0F5132] sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-xs">
                  <span>🇮🇳</span>
                  <span>India&apos;s First AI-Powered Packaged Food Scanner</span>
                </div>

                <h1 className="fs-h1-hero text-[#0A3622]">
                  See Beyond the Label.
                </h1>

                <p className="fs-p-body mx-auto max-w-md text-[#4B5563]">
                  Scan packaged foods to understand what&apos;s inside and receive
                  personalised recommendations designed for your health.
                </p>

                {/* Side-by-side Store Buttons */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5 sm:gap-3 sm:pt-1">
                  <a
                    href="/get-app"
                    className="flex items-center gap-2 rounded-xl bg-[#006837] px-3.5 py-2 text-white shadow-sm transition hover:bg-[#00552D] sm:gap-3 sm:px-5 sm:py-2.5"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-5 w-5 shrink-0 sm:h-6 sm:w-6"
                      aria-hidden="true"
                    >
                      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                    </svg>
                    <span className="flex flex-col text-left leading-tight">
                      <span className="text-[9px] text-emerald-100 sm:text-[10px]">
                        Download on the
                      </span>
                      <span className="text-xs font-semibold sm:text-sm">App Store</span>
                    </span>
                  </a>

                  <a
                    href="/get-app"
                    className="flex items-center gap-2 rounded-xl border border-[#00A651]/40 bg-white px-3.5 py-2 text-[#111827] shadow-sm transition hover:border-[#00A651] hover:bg-[#F9FAFB] sm:gap-3 sm:px-5 sm:py-2.5"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 shrink-0 sm:h-5 sm:w-5"
                      aria-hidden="true"
                    >
                      <path fill="#00D2FF" d="M3.6 1.8c-.3.3-.5.8-.5 1.4v17.6c0 .6.2 1.1.5 1.4l.1.1 9.9-9.9v-.2L3.7 1.7l-.1.1z" />
                      <path fill="#00E676" d="M16.9 15.6l-3.3-3.3v-.2l3.3-3.3.1.1 3.9 2.2c1.1.6 1.1 1.7 0 2.3l-3.9 2.2-.1 0z" />
                      <path fill="#FF3D00" d="M17 15.5l-3.4-3.4-9.9 9.9c.4.4 1 .4 1.7 0l11.6-6.5z" />
                      <path fill="#FFC400" d="M17 8.5L5.4 2C4.7 1.6 4.1 1.6 3.7 2l9.9 9.9 3.4-3.4z" />
                    </svg>
                    <span className="flex flex-col text-left leading-tight">
                      <span className="text-[9px] text-[#4B5563] sm:text-[10px]">
                        Get it on
                      </span>
                      <span className="text-xs font-semibold sm:text-sm">Google Play</span>
                    </span>
                  </a>
                </div>

                {/* 3-Column Feature Strip */}
                <div className="mx-auto grid max-w-md grid-cols-3 divide-x divide-[#E5E7EB] pt-1.5 sm:pt-3">
                  <div className="flex flex-col items-center pr-2 text-center sm:pr-3">
                    <span className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF7EE] text-[#00A651] sm:mb-2 sm:h-10 sm:w-10">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true">
                        <path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2" strokeLinecap="round" />
                        <path d="M7 12h10" strokeLinecap="round" />
                      </svg>
                    </span>
                    <span className="text-[10.5px] font-semibold leading-tight text-[#1F2937] sm:text-xs">
                      Scan &amp; Decode
                    </span>
                  </div>

                  <div className="flex flex-col items-center px-2 text-center sm:px-3">
                    <span className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF7EE] text-[#00A651] sm:mb-2 sm:h-10 sm:w-10">
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true">
                        <rect x="4" y="12" width="3.5" height="7" rx="1" />
                        <rect x="10.25" y="7" width="3.5" height="12" rx="1" />
                        <rect x="16.5" y="10" width="3.5" height="9" rx="1" />
                      </svg>
                    </span>
                    <span className="text-[10.5px] font-semibold leading-tight text-[#1F2937] sm:text-xs">
                      Health Insights
                    </span>
                  </div>

                  <div className="flex flex-col items-center pl-2 text-center sm:pl-3">
                    <span className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF7EE] text-[#00A651] sm:mb-2 sm:h-10 sm:w-10">
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true">
                        <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66l.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
                      </svg>
                    </span>
                    <span className="text-[10.5px] font-semibold leading-tight text-[#1F2937] sm:text-xs">
                      Better Choices
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bottom-Center Scroll Pill */}
          {heroOpacity > 0.05 && (
            <div
              className="pointer-events-none absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-1 sm:bottom-4"
              style={{ opacity: heroOpacity }}
            >
              <button
                type="button"
                onClick={handleEnterStore}
                className="pointer-events-auto inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-[11px] font-semibold text-[#1F2937] shadow-[0_6px_20px_rgba(0,0,0,0.08)] transition hover:border-[#00A651]/40 hover:text-[#006837] sm:px-5 sm:py-2.5 sm:text-xs"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#EAF7EE] text-[#00A651]">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z" clipRule="evenodd" />
                  </svg>
                </span>
                <span>Scroll to walk into the store</span>
              </button>
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4 animate-bounce text-[#374151]"
                aria-hidden="true"
              >
                <path d="M6 8l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          )}

          {/* Story Card (Steps 1–6 & Done) */}
          {activeStep && (
            <div className="pointer-events-auto absolute bottom-3 left-3 right-3 z-20 max-w-[440px] rounded-2xl border border-[#E5E7EB] bg-white/95 p-4 shadow-[0_12px_36px_rgba(0,0,0,0.08)] backdrop-blur-sm sm:bottom-10 sm:left-8 sm:right-auto sm:p-6 md:bottom-12 md:left-[12%] lg:bottom-14 lg:left-[18%] lg:p-7">
              <span className="inline-block rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#007A37] sm:px-3 sm:py-1 sm:text-xs">
                {activeStep.badge}
              </span>
              <h2
                className="fs-h3-card mt-2 sm:mt-3"
                style={{ color: activeStep.titleColor }}
              >
                {activeStep.title}
              </h2>
              <p className="fs-p-body mt-1.5 text-[#4B5563] sm:mt-2">
                {activeStep.body}
              </p>
              {"hasCta" in activeStep && activeStep.hasCta && (
                <a
                  href="/get-app"
                  className="mt-3 inline-flex items-center justify-center rounded-full bg-[#007A37] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#00662E] sm:mt-4 sm:px-5 sm:py-2.5"
                >
                  Get the app
                </a>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Sanskrit Quote Section below the 3D Store */}
      <section
        ref={quoteRef}
        className="flex min-h-[180px] w-full flex-col items-center justify-center bg-[var(--fs-cream-quote)] px-4 py-12 text-center sm:min-h-[240px] sm:px-8 sm:py-20 lg:min-h-[280px] lg:py-24"
        style={{ scrollMarginTop: `${headerHeight}px` }}
      >
        <div className="mx-auto max-w-4xl">
          <p
            className="text-balance text-[clamp(1.45rem,5.5vw,3.375rem)] font-extrabold leading-[1.25] tracking-normal text-[var(--fs-green-primary)]"
            style={{ fontFamily: "var(--font-devanagari-serif), serif" }}
          >
            आहारशुद्धौ सत्त्वशुद्धिः
          </p>
          <p className="mt-3 text-[clamp(0.875rem,2vw,1.0625rem)] font-normal leading-relaxed text-[var(--fs-text-secondary)] sm:mt-4">
            When food is pure, the mind becomes pure.
          </p>
        </div>
      </section>
    </>
  );
}

