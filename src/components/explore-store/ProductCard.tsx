"use client";

import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { useState } from "react";
import { useExploreStore } from "@/store/useExploreStore";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useCustomerFavoriteIds } from "@/hooks/useCustomerFavoriteIds";
import VegMark from "./VegMark";
import ProductPackThumbnail from "./ProductPackThumbnail";
import { getGradeMeta } from "./storeService";
import { HealthGrade, StoreProduct } from "./types";
import { FavoriteListPopover } from "./FavoriteListPopover";

const GRADE_TINT: Record<HealthGrade, string> = {
  A: "#EAF7EF",
  B: "#F1F8E6",
  C: "#FBF6E1",
  D: "#FDF0E6",
  E: "#FDECEC",
};

interface ProductCardProps {
  product: StoreProduct;
  /** Load the image right away (cards visible without scrolling). */
  priority?: boolean;
}

export default function ProductCard({
  product,
  priority = false,
}: ProductCardProps) {
  const href = ROUTES.store.product(product.id);
  const gradeMeta = getGradeMeta(product.grade);
  const { isAuthenticated } = useAuthSession();
  const customerFavoriteIds = useCustomerFavoriteIds();
  const favoriteLists = useExploreStore((state) => state.favoriteLists);
  const guestFavouriteList =
    favoriteLists.find(
      (l) => l.id === "favourite" || l.name.toLowerCase() === "favourite"
    ) ?? favoriteLists[0];
  const isSaved = isAuthenticated
    ? customerFavoriteIds.has(product.id)
    : Boolean(guestFavouriteList?.productIds.includes(product.id));
  const [listPopoverOpen, setListPopoverOpen] = useState(false);

  return (
    <article
      style={{ transition: "box-shadow 0.25s" }}
      className={`group flex min-w-0 flex-col rounded-[20px] border bg-white p-2.5 hover:shadow-[0_18px_36px_rgba(10,92,43,0.13)] min-[375px]:p-2 sm:rounded-[22px] ${product.isSponsored ? "border-[#F2DF8D]" : "border-[#E6EEE9]"
        }`}
    >
      {/* Top Visual Stage (compact height below 375px, square from 375px+) */}
      <div
        style={{
          backgroundColor: product.isSponsored
            ? "#FEF5C8"
            : GRADE_TINT[product.grade],
        }}
        className="relative mb-2.5 flex h-[150px] w-full items-center justify-center overflow-hidden rounded-[16px] p-2.5 min-[375px]:mb-3 min-[375px]:aspect-square min-[375px]:h-auto min-[375px]:rounded-[14px] min-[375px]:p-[10px] sm:rounded-[16px] sm:p-4"
      >
        {/* Top-Left: Grade Ribbon Flag */}
        {!product.isUnscored && (
          <div
            className="absolute left-3 top-0 z-10 flex w-[34px] flex-col items-center pb-2.5 pt-1.5 text-white shadow-xs min-[375px]:left-2.5"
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
        )}

        {/* Top-Right: Save Heart Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setListPopoverOpen(true);
          }}
          aria-label={
            isSaved
              ? `Manage ${product.name} in lists`
              : `Save ${product.name} to a list`
          }
          aria-pressed={isSaved}
          aria-expanded={listPopoverOpen}
          className="absolute right-3 top-3 z-10 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white text-[#4A5E52] shadow-xs transition hover:scale-105 hover:text-[#E3262B] min-[375px]:right-2.5 min-[375px]:top-2.5"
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
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center"
        >
          <ProductPackThumbnail
            product={product}
            size="card"
            priority={priority}
          />
        </Link>

        {/* Bottom-Left: Sponsored Badge */}
        {product.isSponsored && (
          <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full border border-[#EAB308]/40 bg-[#FEF5C8] px-2.5 py-0.5 text-[10.5px] font-bold text-[#92400E] shadow-2xs min-[375px]:bottom-2 min-[375px]:left-2.5">
            <span aria-hidden="true">📢</span>
            Sponsored
          </span>
        )}
      </div>

      {/* Bottom Body */}
      <div className="flex min-w-0 flex-1 flex-col justify-between px-1.5 pb-1.5 pt-0">
        <div className="min-w-0">
          {/* Meta: Veg + Weight + Swadeshi */}
          <div className="flex flex-wrap items-center gap-1.5">
            <VegMark dietMark={product.dietMark} />

            <span className="whitespace-nowrap rounded-md bg-[#F1F4F2] px-2 py-0.5 text-[11px] font-extrabold text-[#4A5E52] min-[375px]:px-1.5 min-[375px]:text-[10.5px]">
              {product.weight}
            </span>

            {product.isSwadeshi && (
              <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-extrabold text-[#92400E] min-[375px]:text-[10.5px]">
                <span aria-hidden="true">🇮🇳</span> स्वदेशी
              </span>
            )}
          </div>

          {/* Product Name */}
          <Link
            href={href}
            className="mt-2 block w-full text-left min-[375px]:mt-1.5"
          >
            <h3 className="line-clamp-2 text-[16px] font-extrabold leading-[1.3] text-[#14261B] transition-colors min-[375px]:text-[14.5px] min-[375px]:leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Brand + Category (paired on one row below 375px, stacked from 375px+) */}
          <div className="mt-1.5 flex min-w-0 flex-wrap items-center justify-between gap-2 min-[375px]:mt-0.5 min-[375px]:block">
            <div className="truncate text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#4A5E52] min-[375px]:text-[11px]">
              {product.brand}
            </div>

            <div className="min-w-0 min-[375px]:mt-2">
              <span className="inline-flex max-w-full min-w-0 items-center gap-1 rounded-full border border-[#DCE5DF] bg-[#FAFBF9] px-2.5 py-0.5 text-[11px] font-bold text-[#4A5E52]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3 w-3 shrink-0 text-[#007A37]"
                  aria-hidden="true"
                >
                  <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
                  <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
                </svg>
                <span className="truncate">{product.category}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Footer: Score + VIEW button */}
        <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-[#EDF3EF] pt-2.5 min-[375px]:mt-2 min-[375px]:items-end min-[375px]:gap-2 min-[375px]:border-t-0 min-[375px]:pt-1">
          <div className="min-w-0 leading-none">
            {product.isUnscored ? (
              <span className="text-[13px] font-extrabold text-[#4A5E52]">
                Not rated yet
              </span>
            ) : (
              <>
                <div className="flex items-baseline gap-0.5">
                  <span
                    className="text-[22px] font-black tracking-tight min-[375px]:text-[20px]"
                    style={{ color: gradeMeta.bgColor }}
                  >
                    {product.score}
                  </span>
                  <span className="text-[12px] font-bold text-[#4A5E52] min-[375px]:text-[11px]">
                    /100
                  </span>
                </div>
                <span
                  className="mt-0.5 block truncate text-[11.5px] font-extrabold min-[375px]:text-[11px]"
                  style={{ color: gradeMeta.bgColor }}
                >
                  {product.verdict}
                </span>
              </>
            )}
          </div>

          <Link
            href={href}
            aria-label={`View ${product.name}`}
            className="inline-flex h-[36px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#00A651] bg-[#F2FBF5] px-4 text-[12px] font-black tracking-[0.03em] text-[#007A37] transition-colors duration-200 group-hover:border-[#007A37] group-hover:bg-[#007A37] group-hover:text-white min-[375px]:h-[30px] min-[375px]:gap-1 min-[375px]:px-[9px] min-[375px]:text-[11.5px] sm:h-[34px] sm:px-3"
          >
            <span className="min-[375px]:hidden sm:inline">VIEW</span>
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
          </Link>
        </div>
      </div>
      <FavoriteListPopover
        product={product}
        isOpen={listPopoverOpen}
        onClose={() => setListPopoverOpen(false)}
      />
    </article>
  );
}
