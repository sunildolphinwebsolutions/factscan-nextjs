"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

const TICK_SPACING_PX = { vertical: 13, horizontal: 16 } as const;

interface EditRulerProps {
  orientation: "vertical" | "horizontal";
  value: number;
  min: number;
  max: number;
  label: string;
  valueText: string;
  onChange: (value: number) => void;
  className?: string;
}

/** Ruler on the dark stage: drag it, scroll over it or use the arrow keys. */
export default function EditRuler({
  orientation,
  value,
  min,
  max,
  label,
  valueText,
  onChange,
  className = "",
}: EditRulerProps) {
  const isVertical = orientation === "vertical";
  const spacing = TICK_SPACING_PX[orientation];
  const rulerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ start: number; value: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const change = (next: number) => {
    const clamped = Math.max(min, Math.min(max, Math.round(next)));
    if (clamped !== value) onChange(clamped);
  };
  const stepRef = useRef<(step: number) => void>(() => {});
  useEffect(() => {
    stepRef.current = (step) => change(value + step);
  });

  // Non-passive, so scrolling over the ruler does not scroll the page.
  useEffect(() => {
    const el = rulerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      // Up is taller on the vertical ruler; right / down is more on the other.
      if (delta !== 0) stepRef.current(delta > 0 === isVertical ? -1 : 1);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [isVertical]);

  const position = (e: PointerEvent) => (isVertical ? e.clientY : -e.clientX);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { start: position(e), value };
    setIsDragging(true);
  };
  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag) change(drag.value + (position(e) - drag.start) / spacing);
  };
  const handlePointerEnd = () => {
    dragRef.current = null;
    setIsDragging(false);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    const step = {
      ArrowUp: 1,
      ArrowRight: 1,
      ArrowDown: -1,
      ArrowLeft: -1,
      PageUp: 5,
      PageDown: -5,
    }[e.key];
    if (!step) return;
    e.preventDefault();
    change(value + step);
  };

  const offset = (value - min) * spacing;

  return (
    <div
      ref={rulerRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation={orientation}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
      className={`relative shrink-0 touch-none overflow-hidden select-none focus-visible:ring-3 focus-visible:ring-[#FFC800] focus-visible:outline-none focus-visible:ring-inset ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      } ${className}`}
    >
      <div
        className={`absolute inset-0 ${
          isDragging
            ? ""
            : "transition-transform duration-150 ease-out motion-reduce:transition-none"
        }`}
        style={{
          transform: isVertical
            ? `translateY(${offset}px)`
            : `translateX(${-offset}px)`,
        }}
      >
        {Array.from({ length: max - min + 1 }, (_, index) => {
          const tick = min + index;
          const isMajor = tick % 5 === 0;
          // Hidden next to the marker, where it would be covered.
          const hasLabel = tick % 10 === 0 && Math.abs(tick - value) > 1;
          return isVertical ? (
            <span
              key={tick}
              className="absolute right-0 flex -translate-y-1/2 items-center gap-2"
              style={{ top: `calc(50% - ${index * spacing}px)` }}
            >
              {hasLabel && <TickLabel value={tick} />}
              <span
                className={`h-0.5 bg-[#7FA58F] ${isMajor ? "w-[30px]" : "w-4"}`}
              />
            </span>
          ) : (
            <span
              key={tick}
              className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center gap-1.5"
              style={{ left: `calc(50% + ${index * spacing}px)` }}
            >
              {hasLabel && <TickLabel value={tick} />}
              <span
                className={`w-0.5 bg-[#7FA58F] ${isMajor ? "h-[30px]" : "h-4"}`}
              />
            </span>
          );
        })}
      </div>

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bg-[#FFC800] ${
          isVertical
            ? "top-1/2 right-0 h-1 w-[58px] -translate-y-1/2"
            : "bottom-0 left-1/2 h-11 w-1 -translate-x-1/2"
        }`}
      />
    </div>
  );
}

function TickLabel({ value }: { value: number }) {
  return (
    <span className="text-[13px] leading-none font-bold text-[#CFE3D7] tabular-nums">
      {value}
    </span>
  );
}
