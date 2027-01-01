"use client";

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { useSlideValue } from "@/hooks/useSlideValue";

const VARIANTS = {
  /** Onboarding, like the mobile app. */
  app: {
    tick: "bg-[#B0B0B0]",
    activeTick: "bg-fs-app-green",
    label: "text-[#6F6F76]",
    marker: "bg-fs-app-green",
    chevron: "text-fs-app-green",
    ring: "focus-visible:ring-fs-app-green/40",
    major: 38,
    minor: 20,
  },
  /** On the dark stage of "Edit Personalisation Details". */
  edit: {
    tick: "bg-[#7FA58F]",
    activeTick: "bg-[#FFC800]",
    label: "text-[#CFE3D7]",
    marker: "bg-[#FFC800]",
    chevron: "text-[#FFC800]",
    ring: "focus-visible:ring-[#FFC800]",
    major: 30,
    minor: 16,
  },
} as const;

const SPACING_PX = { vertical: 14, horizontal: 15 } as const;
/** Enough for the widest ruler; the others are outside of it. */
const SIDE_TICKS = 42;
/** Ticks closer to the marker than this are longer. */
const LENS_TICKS = 4;

interface SlideRulerProps {
  variant: keyof typeof VARIANTS;
  orientation: "vertical" | "horizontal";
  value: number;
  min: number;
  max: number;
  label: string;
  valueText: string;
  onChange: (value: number) => void;
  /** Sets the size. */
  className?: string;
}

/** A scale that slides under a fixed marker. */
export default function SlideRuler({
  variant,
  orientation,
  value,
  min,
  max,
  label,
  valueText,
  onChange,
  className = "",
}: SlideRulerProps) {
  const isVertical = orientation === "vertical";
  const spacing = SPACING_PX[orientation];
  const styles = VARIANTS[variant];
  const { elementRef, position, isSliding, hasInteracted, handlers } =
    useSlideValue<HTMLDivElement>({
      value,
      min,
      max,
      spacing,
      axis: isVertical ? "y" : "x",
      onChange,
    });

  const first = Math.max(min, Math.round(position) - SIDE_TICKS);
  const last = Math.min(max, Math.round(position) + SIDE_TICKS);
  const [MoreIcon, LessIcon] = isVertical
    ? [ChevronUp, ChevronDown]
    : [ChevronRight, ChevronLeft];
  const nudge = isVertical
    ? "animate-[fs-slide-nudge-y_1.3s_ease-in-out_0.6s_1]"
    : "animate-[fs-slide-nudge-x_1.3s_ease-in-out_0.6s_1]";

  return (
    <div
      ref={elementRef}
      {...handlers}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation={orientation}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      className={`relative shrink-0 overflow-hidden select-none focus-visible:rounded-xl focus-visible:ring-3 focus-visible:outline-none focus-visible:ring-inset ${
        isVertical ? "touch-none" : "touch-pan-y"
      } ${isSliding ? "cursor-grabbing" : "cursor-grab"} ${styles.ring} ${className}`}
    >
      {/* Fades out at both ends, where the arrows are. */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${
          isVertical
            ? "[mask-image:linear-gradient(to_bottom,transparent_22px,#000_64px,#000_calc(100%-64px),transparent_calc(100%-22px))]"
            : "[mask-image:linear-gradient(to_right,transparent_26px,#000_80px,#000_calc(100%-80px),transparent_calc(100%-26px))]"
        }`}
      >
        <div
          className={`absolute inset-0 ${
            hasInteracted ? "" : `${nudge} motion-reduce:animate-none`
          }`}
        >
          {Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => {
            const tick = first + index;
            const offset = tick - position;
            const distance = Math.abs(offset);
            const lens = Math.max(0, 1 - distance / LENS_TICKS);
            const length =
              (tick % 5 === 0 ? styles.major : styles.minor) + lens * 18;
            const color =
              distance < LENS_TICKS - 1 ? styles.activeTick : styles.tick;
            const place = `calc(50% + ${((isVertical ? -offset : offset) * spacing).toFixed(1)}px)`;
            return (
              <span
                key={tick}
                className={`absolute flex items-center ${
                  isVertical
                    ? "right-0 -translate-y-1/2 gap-2"
                    : "bottom-0 -translate-x-1/2 flex-col gap-1.5"
                }`}
                style={isVertical ? { top: place } : { left: place }}
              >
                {tick % 10 === 0 && (
                  <span
                    className={`text-[13px] leading-none font-bold tabular-nums ${styles.label}`}
                    // Gone next to the marker, where it would be covered.
                    style={{ opacity: Math.min(1, Math.max(0, distance - 1)) }}
                  >
                    {tick}
                  </span>
                )}
                <span
                  className={`rounded-full ${color}`}
                  style={
                    isVertical
                      ? { width: length, height: 2 }
                      : { width: 2, height: length }
                  }
                />
              </span>
            );
          })}
        </div>
      </div>

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute rounded-full transition-[width,height] duration-200 motion-reduce:transition-none ${styles.marker} ${
          isVertical
            ? `top-1/2 right-0 h-1 -translate-y-1/2 ${isSliding ? "w-[84px]" : "w-[68px]"}`
            : `bottom-0 left-1/2 w-1 -translate-x-1/2 ${isSliding ? "h-[66px]" : "h-[56px]"}`
        }`}
      />

      <MoreIcon
        size={22}
        strokeWidth={2.8}
        aria-hidden="true"
        className={`pointer-events-none absolute ${styles.chevron} ${
          isVertical
            ? "top-0 right-2 animate-[fs-slide-chevron-up_1.3s_ease-in-out_infinite]"
            : "right-1 bottom-2 animate-[fs-slide-chevron-right_1.3s_ease-in-out_infinite]"
        } motion-reduce:animate-none ${value >= max ? "invisible" : ""}`}
      />
      <LessIcon
        size={22}
        strokeWidth={2.8}
        aria-hidden="true"
        className={`pointer-events-none absolute ${styles.chevron} ${
          isVertical
            ? "right-2 bottom-0 animate-[fs-slide-chevron-down_1.3s_ease-in-out_infinite]"
            : "bottom-2 left-1 animate-[fs-slide-chevron-left_1.3s_ease-in-out_infinite]"
        } motion-reduce:animate-none ${value <= min ? "invisible" : ""}`}
      />
    </div>
  );
}
