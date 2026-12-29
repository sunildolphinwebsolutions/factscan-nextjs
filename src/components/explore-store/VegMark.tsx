import type { StoreProduct } from "./types";

interface VegMarkProps {
  /** `undefined` (mock products) means veg; `null` means the API does not know. */
  dietMark: StoreProduct["dietMark"];
  size?: "sm" | "md";
}

/** Indian veg (green) / non-veg (red) label mark. Nothing when the diet is unknown. */
export default function VegMark({
  dietMark = "veg",
  size = "sm",
}: VegMarkProps) {
  if (dietMark === null) return null;
  const isVeg = dietMark === "veg";
  const box =
    size === "sm"
      ? "h-3.5 w-3.5 rounded-[3px] border"
      : "h-5 w-5 rounded-[4px] border-[1.5px]";
  const dot = size === "sm" ? "h-1.5 w-1.5" : "h-2.5 w-2.5";
  const label = isVeg ? "Vegetarian" : "Non-vegetarian";

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={`flex shrink-0 items-center justify-center bg-white ${box} ${isVeg ? "border-[#00843A]" : "border-[#DC2626]"}`}
    >
      <span
        className={`rounded-full ${dot} ${isVeg ? "bg-[#00843A]" : "bg-[#DC2626]"}`}
      />
    </span>
  );
}
