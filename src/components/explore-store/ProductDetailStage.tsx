"use client";

import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { ChevronRightIcon } from "./StoreIcons";
import { getProductImage } from "./storeService";
import { StoreProduct } from "./types";

interface ProductDetailStageProps {
  product: StoreProduct;
  isSaved: boolean;
  copiedShare: boolean;
  onToggleSave: () => void;
  onShare: () => void;
}

export default function ProductDetailStage({
  product,
  isSaved,
  copiedShare,
  onToggleSave,
  onShare,
}: ProductDetailStageProps) {
  const imageSrc = getProductImage(product);

  return (
    <div>
      {/* Breadcrumb */}
      <nav
        className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#4A5E52] sm:mb-4 sm:text-[13px]"
        aria-label="Breadcrumb"
      >
        <Link href={ROUTES.home} className="transition hover:text-[#0A5C2B]">
          Home
        </Link>
        <ChevronRightIcon className="h-3.5 w-3.5 text-[#8AA093]" />
        <Link
          href={ROUTES.store.root}
          className="transition hover:text-[#0A5C2B]"
        >
          Explore Store
        </Link>
        <ChevronRightIcon className="h-3.5 w-3.5 text-[#8AA093]" />
        <Link
          href={ROUTES.store.root}
          className="transition hover:text-[#0A5C2B]"
        >
          {product.category}
        </Link>
        <ChevronRightIcon className="h-3.5 w-3.5 text-[#8AA093]" />
        <span className="truncate font-bold text-[#14261B]" aria-current="page">
          {product.name}
        </span>
      </nav>

      {/* Large Product Stage (501.3 x 567.2 on desktop) */}
      <div className="relative flex min-h-[300px] w-full items-center justify-center overflow-hidden rounded-[20px] border border-[#E6EEE9] bg-[radial-gradient(circle_at_center,#FFFFFF_0%,#F4F7F5_100%)] p-5 sm:min-h-[420px] sm:rounded-[24px] sm:p-8 lg:min-h-[520px] xl:min-h-[567px]">
        {/* Top-Left: Veg Pill */}
        <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#DCE5DF] bg-white px-3 py-1 text-xs font-extrabold text-[#00843A] shadow-2xs">
          <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border border-[#00843A] bg-white">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00843A]" />
          </span>
          Veg
        </span>

        {/* Top-Right: Save & Share Buttons */}
        <div className="absolute right-4 top-4 z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={onToggleSave}
            aria-label={
              isSaved
                ? `Remove ${product.name} from My List`
                : `Save ${product.name} to My List`
            }
            aria-pressed={isSaved}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[#E6EEE9] bg-white text-[#4A5E52] shadow-xs transition hover:scale-105 hover:text-[#E3262B]"
          >
            <svg
              viewBox="0 0 24 24"
              fill={isSaved ? "#E3262B" : "none"}
              stroke={isSaved ? "#E3262B" : "currentColor"}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-[18px] w-[18px]"
              aria-hidden="true"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onShare}
            aria-label="Share product"
            title={copiedShare ? "Link copied!" : "Share product"}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[#E6EEE9] bg-white text-[#4A5E52] shadow-xs transition hover:scale-105 hover:text-[#00843A]"
          >
            {copiedShare ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="#00843A"
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-[18px] w-[18px]"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-[18px] w-[18px]"
                aria-hidden="true"
              >
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
                <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
              </svg>
            )}
          </button>
        </div>

        {/* High-res Product Image */}
        <img
          src={imageSrc}
          alt={product.name}
          className="max-h-[340px] w-auto max-w-[82%] object-contain mix-blend-multiply transition-transform duration-300 hover:scale-[1.03]"
        />
      </div>
    </div>
  );
}

