"use client";

import { useMemo } from "react";
import {
  FlameIcon,
  TrendingDownIcon,
  TrendingUpIcon,
} from "./StoreIcons";
import {
  formatScanCount,
  getGradeMeta,
  getMostScannedProducts,
  getPreviousMonthLabel,
  getProductImage,
  RankedScannedProduct,
} from "./storeService";
import type { ExploreStoreMostScannedProduct } from "@/types/exploreStore";
import { normalizeStoreImageUrl } from "./exploreStoreMappers";
import { HealthGrade, ScoreVerdict, StoreProduct } from "./types";

interface MostScannedSectionProps {
  onSelectProduct: (product: StoreProduct) => void;
  onSeeAllMostScanned: () => void;
  mostScannedProducts?: ExploreStoreMostScannedProduct[];
}

const GRADE_TINT: Record<HealthGrade, string> = {
  A: "#EAF7EF",
  B: "#F1F8E6",
  C: "#FBF6E1",
  D: "#FDF0E6",
  E: "#FDECEC",
};

const VALID_GRADES = new Set<HealthGrade>(["A", "B", "C", "D", "E"]);

function toHealthGrade(grade: string | null | undefined): HealthGrade {
  const upper = grade?.toUpperCase() as HealthGrade | undefined;
  return upper && VALID_GRADES.has(upper) ? upper : "C";
}

function mapApiMostScannedToRanked(
  item: ExploreStoreMostScannedProduct
): RankedScannedProduct {
  const grade = toHealthGrade(item.grade);
  const verdict = (item.quality ??
    (grade === "A"
      ? "Excellent"
      : grade === "B"
        ? "Good"
        : grade === "C"
          ? "Average"
          : "Poor")) as ScoreVerdict;

  const product: StoreProduct = {
    id: String(item.id),
    name: item.name,
    brand: item.brand,
    weight: item.weight ?? "",
    category: "Snacks & Bars",
    grade,
    score: item.score ?? 0,
    verdict,
    images: [normalizeStoreImageUrl(item.image)],
    tags: [],
    warnings: [],
    positives: [],
    scanCount: item.scan_count,
    price: 0,
    packBg: "#F4F7F5",
    packAccent: "#00843A",
    packTextColor: "#14261B",
    nutritionPer100g: {
      energyKcal: 0,
      proteinG: 0,
      sugarG: 0,
      fibreG: 0,
      sodiumMg: 0,
      satFatG: 0,
    },
  };

  return {
    product,
    rank: item.rank,
    scans: item.scan_count,
    trendPercent: item.growth_percent ?? 0,
  };
}

export default function MostScannedSection({
  onSelectProduct,
  onSeeAllMostScanned,
  mostScannedProducts,
}: MostScannedSectionProps) {
  const monthLabel = useMemo(() => getPreviousMonthLabel(), []);
  const topProducts = useMemo(() => {
    if (mostScannedProducts && mostScannedProducts.length > 0) {
      return mostScannedProducts.slice(0, 10).map(mapApiMostScannedToRanked);
    }
    return getMostScannedProducts(10);
  }, [mostScannedProducts]);

  const leftCol = topProducts.slice(0, 5);
  const rightCol = topProducts.slice(5, 10);

  const renderRow = (item: RankedScannedProduct) => {
    const { product, rank, scans, trendPercent } = item;
    const gradeMeta = getGradeMeta(product.grade);
    const imageSrc = getProductImage(product);
    const isUp = trendPercent >= 0;

    return (
      <button
        key={product.id}
        type="button"
        onClick={() => onSelectProduct(product)}
        className="grid w-full cursor-pointer grid-cols-[30px_52px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-[14px] border-b border-[#EEF3F0] px-1 py-3 text-left transition-colors last:border-b-0 hover:bg-[#F7FBF8] sm:grid-cols-[44px_64px_minmax(0,1fr)_auto] sm:gap-3.5 sm:px-1.5 sm:py-3.5"
      >
        <span
          className={`text-center text-[1.4rem] font-black leading-none tracking-[-0.04em] sm:text-[30.4px] ${
            rank <= 3 ? "text-[#00843A]" : "text-[#C9D6CE]"
          }`}
        >
          {rank}
        </span>

        <span
          className="relative grid h-[52px] w-[52px] place-items-center rounded-[14px] sm:h-[64px] sm:w-[64px]"
          style={{ backgroundColor: GRADE_TINT[product.grade] }}
        >
          <img
            src={imageSrc}
            alt={product.name}
            className="h-[42px] w-[42px] object-contain mix-blend-multiply sm:h-[50px] sm:w-[50px]"
            loading="lazy"
          />
          <span
            className="absolute -bottom-2 -right-1.5 flex min-h-[29px] w-[26px] flex-col items-center pb-1.5 pt-0.5 text-white shadow-xs"
            style={{
              backgroundColor: gradeMeta.bgColor,
              clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)",
            }}
            aria-label={`Grade ${product.grade}`}
          >
            <span className="rounded-[2px] bg-white px-[2px] text-[5.5px] font-black uppercase leading-tight tracking-[0.03em] text-[#14261B]">
              GRADE
            </span>
            <span className="text-[12px] font-black leading-none">
              {product.grade}
            </span>
          </span>
        </span>

        <span className="min-w-0">
          <b className="block truncate text-[14.5px] font-extrabold text-[#14261B] sm:text-[16px]">
            {product.name}
          </b>
          <small className="mt-[3px] flex items-center gap-2 text-[12.8px] font-bold text-[#4A5E52]">
            <span
              className="inline-block h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: gradeMeta.dotColor }}
              aria-hidden="true"
            />
            {product.score}/100 · {product.verdict}
          </small>
        </span>

        <span className="text-right">
          <b className="block text-[15.2px] font-black text-[#14261B]">
            {formatScanCount(scans)}{" "}
            <em className="text-[11.84px] font-bold not-italic text-[#4A5E52]">
              scans
            </em>
          </b>
          <span
            className={`mt-0.5 inline-flex items-center gap-1 text-[12.16px] font-extrabold ${
              isUp ? "text-[#0A8A3E]" : "text-[#D92D20]"
            }`}
          >
            {isUp ? (
              <TrendingUpIcon className="h-3.5 w-3.5" />
            ) : (
              <TrendingDownIcon className="h-3.5 w-3.5" />
            )}
            {Math.abs(trendPercent)}%
          </span>
        </span>
      </button>
    );
  };

  return (
    <section
      className="mx-auto mt-6 max-w-[1248px] px-4 sm:mt-10 sm:px-6"
      aria-labelledby="trendTitle"
    >
      <div className="mb-3 flex flex-col items-start justify-between gap-2.5 sm:mb-4 sm:flex-row sm:items-end sm:gap-4">
        <div>
          <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#FFF1E6] px-[11px] py-[5px] text-[11.84px] font-black tracking-[0.08em] text-[#C2410C] sm:mb-[10px]">
            <FlameIcon className="h-3.5 w-3.5" />
            TRENDING
          </span>
          <h2
            id="trendTitle"
            className="text-[1.3rem] font-extrabold tracking-[-0.02em] text-[#14261B] sm:text-[25.6px]"
          >
            Most scanned last month
          </h2>
          <p
            id="trendSub"
            className="mt-1 text-sm font-semibold text-[#4A5E52] sm:text-[16px]"
          >
            The 10 products people scanned most on FactsScan in {monthLabel}
          </p>
        </div>

        <button
          id="trendAll"
          type="button"
          onClick={onSeeAllMostScanned}
          className="inline-flex cursor-pointer items-center whitespace-nowrap rounded-full border border-[#DCE5DF] bg-white px-4 py-2.5 text-[16px] font-extrabold text-[#00843A] transition hover:bg-[#E8F5EC]"
        >
          See all most scanned
        </button>
      </div>

      <div className="grid grid-cols-1 gap-x-7 rounded-[24px] border border-[#DCE5DF] bg-white px-3 py-1.5 sm:px-4 sm:py-2 lg:grid-cols-2 lg:px-6 lg:py-2.5">
        <div className="grid">{leftCol.map(renderRow)}</div>
        <div className="grid border-t border-[#EEF3F0] lg:border-t-0">
          {rightCol.map(renderRow)}
        </div>
      </div>
    </section>
  );
}
