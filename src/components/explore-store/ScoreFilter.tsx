"use client";

import type { ExploreStoreFilters } from "@/types/exploreStore";

/** Each color covers 20 points of the 0–100 score. */
const SCORE_BANDS =
  "linear-gradient(90deg,#E3262B 0 20%,#F58220 20% 40%,#E6B800 40% 60%,#7CC243 60% 80%,#00A651 80% 100%)";
const SCORE_GRADIENT =
  "linear-gradient(90deg,#E3262B 0,#F58220 25%,#E6B800 50%,#7CC243 75%,#00A651 100%)";
const THUMB_CLASS =
  "pointer-events-none absolute left-0 top-0 m-0 h-[38px] w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-[#007A37] [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-md [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-[#007A37] [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md";
const VALUE_CLASS =
  "flex-1 rounded-[10px] border-[1.5px] border-[#E5E7EB] py-1.5 text-center text-base font-black text-[#14261B]";

/** The part of a 0–100 gradient between two scores, so colors keep their score. */
function getGradientPart(image: string, from: number, to: number) {
  const span = to - from;
  return {
    backgroundImage: image,
    backgroundSize: `${span > 0 ? (100 / span) * 100 : 100}% 100%`,
    backgroundPosition: `${span > 0 && span < 100 ? (from / (100 - span)) * 100 : 0}% 0`,
  };
}

interface ScoreFilterProps {
  range: ExploreStoreFilters["score_range"];
  /** `null` for no limit. */
  min: number | null;
  max: number | null;
  productCount: number;
  onChange: (min: number | null, max: number | null) => void;
}

/**
 * Score slider and presets. The slider covers the scores the API found with
 * the other filters; a thumb at its end means no limit on that side.
 */
export default function ScoreFilter({
  range,
  min,
  max,
  productCount,
  onChange,
}: ScoreFilterProps) {
  const low = range.min ?? 0;
  const high = range.max ?? 0;
  const span = high - low;
  const clamp = (score: number) => Math.min(Math.max(score, low), high);
  const thumbMin = clamp(min ?? low);
  const thumbMax = clamp(max ?? high);
  const toPercent = (score: number) => ((score - low) / span) * 100;
  const ticks =
    span >= 4
      ? [0, 1, 2, 3, 4].map((step) => Math.round(low + (span * step) / 4))
      : [low, high];

  return (
    <div className="border-b border-[#E5E7EB] py-3 lg:py-3.5">
      <h4 className="mb-2.5 flex items-center justify-between text-[0.92rem] font-extrabold text-[#14261B]">
        <span>Score</span>
        <span className="text-[0.78rem] font-bold text-[#4A5E52]">
          {productCount}
        </span>
      </h4>

      {/* One score or none leaves nothing to slide. */}
      {span > 0 && (
        <>
          <div className="mb-1.5 flex items-center gap-2">
            <div className={VALUE_CLASS}>
              <small className="block text-[0.68rem] font-bold uppercase tracking-[0.04em] text-[#4A5E52]">
                Min
              </small>
              <span>{min ?? low}</span>
            </div>
            <i className="text-sm font-extrabold not-italic text-[#4A5E52]">
              to
            </i>
            <div className={VALUE_CLASS}>
              <small className="block text-[0.68rem] font-bold uppercase tracking-[0.04em] text-[#4A5E52]">
                Max
              </small>
              <span>{max ?? high}</span>
            </div>
          </div>

          <div className="relative h-[38px]">
            <div
              className="absolute inset-x-0 top-4 h-1.5 rounded-[3px] opacity-25"
              style={getGradientPart(SCORE_BANDS, low, high)}
            />
            <div
              className="absolute top-4 h-1.5 rounded-[3px]"
              style={{
                left: `${toPercent(thumbMin)}%`,
                width: `${toPercent(thumbMax) - toPercent(thumbMin)}%`,
                ...getGradientPart(SCORE_GRADIENT, thumbMin, thumbMax),
              }}
            />
            <input
              type="range"
              min={low}
              max={high}
              step={1}
              value={thumbMin}
              aria-label="Minimum score"
              onChange={(e) => {
                const next = Math.min(+e.target.value, thumbMax);
                onChange(next <= low ? null : next, max);
              }}
              // Above the other thumb when both are at the right end.
              style={{ zIndex: toPercent(thumbMin) > 95 ? 3 : 1 }}
              className={THUMB_CLASS}
            />
            <input
              type="range"
              min={low}
              max={high}
              step={1}
              value={thumbMax}
              aria-label="Maximum score"
              onChange={(e) => {
                const next = Math.max(+e.target.value, thumbMin);
                onChange(min, next >= high ? null : next);
              }}
              className={`${THUMB_CLASS} z-[2]`}
            />
          </div>

          <div className="-mt-0.5 mb-3 flex justify-between text-[0.72rem] font-extrabold text-[#4A5E52]">
            {ticks.map((tick) => (
              <span key={tick}>{tick}</span>
            ))}
          </div>
        </>
      )}

      <div className="flex flex-wrap gap-1.5">
        {range.buckets.map((bucket) => {
          const active = min === bucket.min && max === bucket.max;
          return (
            <button
              key={bucket.value}
              type="button"
              aria-pressed={active}
              onClick={() =>
                active ? onChange(null, null) : onChange(bucket.min, bucket.max)
              }
              className={`h-8 cursor-pointer rounded-full border-[1.5px] px-[11px] text-[0.78rem] font-extrabold transition ${
                active
                  ? "border-[#007A37] bg-[#E8F5EC] text-[#007A37]"
                  : "border-[#E5E7EB] bg-white text-[#14261B] hover:border-[#00A859] hover:text-[#007A37]"
              }`}
            >
              {bucket.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
