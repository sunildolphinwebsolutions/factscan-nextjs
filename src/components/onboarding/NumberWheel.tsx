"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSlideValue } from "@/hooks/useSlideValue";

const VARIANTS = {
  /** Onboarding, like the mobile app. */
  app: {
    spacing: 62,
    gap: 26,
    scales: [1, 0.76, 0.6],
    root: "h-[86px] text-[32px] font-bold sm:h-[98px] sm:text-[34px] [@media(max-height:720px)]:h-[70px] [@media(max-height:720px)]:text-[28px]",
    box: "w-28 rounded-[18px] border-2 border-fs-app-green bg-fs-app-mint",
    boxSliding: "shadow-[0_0_0_5px_rgba(1,178,74,0.16)]",
    chevron: "text-fs-app-green",
    selected: "text-fs-app-green",
    other: "text-[#3F7D59]",
    unit: "text-fs-app-green",
  },
  /** "Edit Personalisation Details". */
  edit: {
    spacing: 72,
    gap: 34,
    scales: [1, 0.6, 0.45],
    root: "h-[104px] text-[44px] font-extrabold tracking-[-0.03em]",
    box: "w-[140px] rounded-[22px] bg-[#007A37]",
    boxSliding: "shadow-[0_0_0_6px_rgba(0,122,55,0.18)]",
    chevron: "text-white",
    selected: "text-white",
    other: "text-[#40614E]",
    unit: "text-white",
  },
} as const;

/** Numbers drawn on each side of the selected one. */
const SIDE_COUNT = 3;

interface NumberWheelProps {
  variant: keyof typeof VARIANTS;
  value: number;
  min: number;
  max: number;
  label: string;
  /** Read out by screen readers, e.g. "70 kilograms". */
  valueText: string;
  /** Shown under the selected number, e.g. "kg". */
  unit?: string;
  format?: (value: number) => string;
  /** Moves a little once when it appears, to show that it slides. */
  hasOpeningMove?: boolean;
  onChange: (value: number) => void;
}

/** Between the sizes of two neighbouring numbers. */
function scaleAt(distance: number, scales: readonly number[]): number {
  const index = Math.min(Math.floor(distance), scales.length - 1);
  const next = scales[Math.min(index + 1, scales.length - 1)];
  return scales[index] + (next - scales[index]) * (distance - index);
}

/** A row of numbers to slide through; the one in the box is selected. */
export default function NumberWheel({
  variant,
  value,
  min,
  max,
  label,
  valueText,
  unit,
  format = String,
  hasOpeningMove = true,
  onChange,
}: NumberWheelProps) {
  const styles = VARIANTS[variant];
  const { elementRef, position, isSliding, hasInteracted, handlers } =
    useSlideValue<HTMLDivElement>({
      value,
      min,
      max,
      spacing: styles.spacing,
      axis: "x",
      onChange,
    });

  const center = Math.round(position);
  const numbers = Array.from(
    { length: SIDE_COUNT * 2 + 1 },
    (_, index) => center - SIDE_COUNT + index
  ).filter((number) => number >= min && number <= max);

  /** 1 at rest; the arrows make room for the numbers passing by. */
  const arrowOpacity = Math.max(0, 1 - Math.abs(position - center) * 6);

  return (
    <div
      ref={elementRef}
      {...handlers}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation="horizontal"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      className={`group relative w-full shrink-0 touch-pan-y overflow-hidden leading-none tabular-nums select-none focus-visible:outline-none ${
        isSliding ? "cursor-grabbing" : "cursor-grab"
      } ${styles.root}`}
    >
      {/* Inset, so the glow around the box is not cut off. */}
      <div
        aria-hidden="true"
        className={`absolute inset-y-1.5 left-1/2 flex -translate-x-1/2 items-center justify-between px-1 transition-[box-shadow,scale] duration-200 group-focus-visible:ring-3 group-focus-visible:ring-[#FFC800] motion-reduce:transition-none ${
          styles.box
        } ${isSliding ? `scale-[1.03] ${styles.boxSliding}` : ""}`}
      >
        <span style={{ opacity: arrowOpacity }}>
          <ChevronLeft
            size={18}
            strokeWidth={2.8}
            className={`animate-[fs-slide-chevron-left_1.3s_ease-in-out_infinite] motion-reduce:animate-none ${styles.chevron} ${
              value <= min ? "invisible" : ""
            }`}
          />
        </span>
        <span style={{ opacity: arrowOpacity }}>
          <ChevronRight
            size={18}
            strokeWidth={2.8}
            className={`animate-[fs-slide-chevron-right_1.3s_ease-in-out_infinite] motion-reduce:animate-none ${styles.chevron} ${
              value >= max ? "invisible" : ""
            }`}
          />
        </span>
      </div>

      <div
        aria-hidden="true"
        className={`absolute inset-x-0 ${unit ? "top-[41%]" : "top-1/2"} ${
          hasInteracted || !hasOpeningMove
            ? ""
            : "animate-[fs-slide-nudge-x_1.3s_ease-in-out_0.6s_1] motion-reduce:animate-none"
        }`}
      >
        {numbers.map((number) => {
          const offset = number - position;
          const distance = Math.abs(offset);
          // The box is wider than the other places.
          const x =
            offset * styles.spacing +
            Math.max(-1, Math.min(1, offset)) * styles.gap;
          return (
            <span
              key={number}
              className={`absolute left-1/2 whitespace-nowrap ${
                distance < 0.5 ? styles.selected : styles.other
              }`}
              style={{
                transform: `translate(calc(-50% + ${x.toFixed(1)}px), -50%) scale(${scaleAt(distance, styles.scales).toFixed(3)})`,
                opacity: Math.max(0, Math.min(1, 3 - distance)).toFixed(2),
              }}
            >
              {format(number)}
            </span>
          );
        })}
      </div>

      {unit && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-[72%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-[14px] font-bold tracking-normal ${styles.unit}`}
        >
          {unit}
        </span>
      )}
    </div>
  );
}
