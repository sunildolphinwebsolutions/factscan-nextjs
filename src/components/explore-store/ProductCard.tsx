"use client";

import { useExploreStore } from "@/store/useExploreStore";
import ProductPackThumbnail from "./ProductPackThumbnail";
import { getGradeMeta } from "./storeService";
import { HealthGrade, StoreProduct } from "./types";

const GRADE_TINT: Record<HealthGrade, string> = {
  A: "#EAF7EF",
  B: "#F1F8E6",
  C: "#FBF6E1",
  D: "#FDF0E6",
  E: "#FDECEC",
};

interface ProductCardProps {
  product: StoreProduct;
  onSelect: (product: StoreProduct) => void;
}

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  const gradeMeta = getGradeMeta(product.grade);
  const savedIds = useExploreStore((state) => state.savedIds);
  const toggleSave = useExploreStore((state) => state.toggleSave);
  const isSaved = savedIds.includes(product.id);

  return (
    <article
      style={{ transition: "box-shadow 0.25s" }}
      className={`group flex flex-col rounded-[22px] border bg-white p-2 hover:shadow-[0_18px_36px_rgba(10,92,43,0.13)] ${product.isSponsored ? "border-[#F2DF8D]" : "border-[#E6EEE9]"
        }`}
    >
      {/* Top Visual Stage (195x195 desktop, 16px padding, 12px bottom margin) */}
      <div
        style={{
          backgroundColor: product.isSponsored
            ? "#FEF5C8"
            : GRADE_TINT[product.grade],
        }}
        className="relative mb-3 flex aspect-square w-full items-center justify-center overflow-hidden rounded-[14px] p-[10px] sm:rounded-[16px] sm:p-4"
      >
        {/* Top-Left: Grade Ribbon Flag */}
        <div
          className="absolute left-2.5 top-0 z-10 flex w-[34px] flex-col items-center pb-2.5 pt-1.5 text-white shadow-xs"
          style={{
            backgroundColor: gradeMeta.bgColor,
            clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)",
          }}
          aria-label={`Grade ${product.grade}`}
        >
          <span className="text-[7px] font-black uppercase tracking-[0.06em] opacity-90">
            GRADE
          </span>
          <span className="text-[15px] font-black leading-none">
            {product.grade}
          </span>
        </div>

        {/* Top-Right: Save Heart Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleSave(product.id);
          }}
          aria-label={
            isSaved
              ? `Remove ${product.name} from My List`
              : `Save ${product.name} to My List`
          }
          aria-pressed={isSaved}
          className="absolute right-2.5 top-2.5 z-10 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white text-[#4A5E52] shadow-xs transition hover:scale-105 hover:text-[#E3262B]"
        >
          <svg
            viewBox="0 0 24 24"
            fill={isSaved ? "#E3262B" : "none"}
            stroke={isSaved ? "#E3262B" : "currentColor"}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>

        {/* Clickable Product Image */}
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="flex w-full cursor-pointer items-center justify-center"
        >
          <ProductPackThumbnail product={product} size="lg" />
        </button>

        {/* Bottom-Left: Sponsored Badge */}
        {product.isSponsored && (
          <span className="absolute bottom-2 left-2.5 inline-flex items-center gap-1 rounded-full border border-[#EAB308]/40 bg-[#FEF5C8] px-2.5 py-0.5 text-[10.5px] font-bold text-[#92400E] shadow-2xs">
            <span aria-hidden="true">📢</span>
            Sponsored
          </span>
        )}
      </div>

      {/* Bottom Body */}
      <div className="flex flex-1 flex-col justify-between px-1.5 pb-1.5 pt-0">
        <div>
          {/* Meta: Veg + Weight + Swadeshi */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border border-[#007A37] bg-white"
              title="Vegetarian"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#007A37]" />
            </span>

            <span className="rounded-md bg-[#F1F4F2] px-1.5 py-0.5 text-[10.5px] font-extrabold text-[#4A5E52]">
              {product.weight}
            </span>

            {product.isSwadeshi && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10.5px] font-extrabold text-[#92400E]">
                <span aria-hidden="true">🇮🇳</span> स्वदेशी
              </span>
            )}
          </div>

          {/* Product Name */}
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="mt-1.5 block w-full cursor-pointer text-left"
          >
            <h3 className="line-clamp-2 text-[14.5px] font-extrabold leading-snug text-[#14261B] transition-colors ">
              {product.name}
            </h3>
          </button>

          {/* Brand */}
          <div className="mt-0.5 truncate text-[11px] font-bold uppercase tracking-[0.04em] text-[#4A5E52]">
            {product.brand}
          </div>

          {/* Category Pill */}
          <div className="mt-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#DCE5DF] bg-[#FAFBF9] px-2.5 py-0.5 text-[11px] font-bold text-[#4A5E52]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3 w-3 text-[#007A37]"
                aria-hidden="true"
              >
                <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
                <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
              </svg>
              {product.category}
            </span>
          </div>
        </div>

        {/* Footer: Score + VIEW button */}
        <div className="mt-3 flex items-end justify-between gap-2 pt-2">
          <div className="leading-none">
            <div className="flex items-baseline gap-0.5">
              <span
                className="text-[20px] font-black tracking-tight"
                style={{ color: gradeMeta.bgColor }}
              >
                {product.score}
              </span>
              <span className="text-[11px] font-bold text-[#4A5E52]">/100</span>
            </div>
            <span
              className="mt-0.5 block text-[11px] font-extrabold"
              style={{ color: gradeMeta.bgColor }}
            >
              {product.verdict}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(product)}
            aria-label={`View ${product.name}`}
            className="inline-flex h-[30px] cursor-pointer items-center gap-1 rounded-xl border border-[#00A651] bg-[#F2FBF5] px-[9px] text-[11.5px] font-black tracking-[0.03em] text-[#007A37] transition-colors duration-200 group-hover:border-[#007A37] group-hover:bg-[#007A37] group-hover:text-white sm:h-[34px] sm:px-3"
          >
            <span className="hidden sm:inline">VIEW</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}
