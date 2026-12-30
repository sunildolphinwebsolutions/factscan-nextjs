"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ROUTES } from "@/lib/routes";
import { useExploreStore } from "@/store/useExploreStore";
import ProductCard from "./ProductCard";
import ProductDetailStage from "./ProductDetailStage";
import ProductPackThumbnail from "./ProductPackThumbnail";
import ProductWarningOctagons from "./ProductWarningOctagons";
import { ProductHighlightsTabs } from "./ProductHighlightsTabs";
import { InfoIcon } from "./StoreIcons";
import { canShowBuyLinks, getGradeMeta } from "./storeService";
import { StoreProduct } from "./types";
import { mapApiProductDetailToStoreProduct } from "./exploreStoreMappers";
import {
  useExploreStoreProductDetailQuery,
  useProductDetailQuery,
  useRelatedProductsQuery,
} from "./useStoreQueries";

interface ProductDetailPageClientProps {
  productId: string;
  /** Known only for mock products; API products are loaded here. */
  initialProduct?: StoreProduct;
}

/** Loads the product from the API, then shows it (or a loading / error state). */
export default function ProductDetailPageClient({
  productId,
  initialProduct,
}: ProductDetailPageClientProps) {
  const { data, isLoading, isFetching, refetch } =
    useExploreStoreProductDetailQuery(productId);
  const product = useMemo(
    () => (data ? mapApiProductDetailToStoreProduct(data) : initialProduct),
    [data, initialProduct],
  );

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [productId]);

  if (isLoading) return <ProductDetailSkeleton />;

  if (!product) {
    return (
      <main className="grid w-full flex-1 place-items-center bg-white px-4 py-20 text-center">
        <div role="alert">
          <h1 className="text-[24px] font-black text-[#14261B]">
            We couldn&apos;t load this product
          </h1>
          <p className="mt-2 text-sm font-semibold text-[#4A5E52]">
            It may no longer be available, or the connection failed.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="cursor-pointer rounded-xl bg-[#00843A] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#0A5C2B] disabled:cursor-wait disabled:opacity-60"
            >
              {isFetching ? "Loading…" : "Try again"}
            </button>
            <Link
              href={ROUTES.store.root}
              className="rounded-xl border border-[#DCE5DF] px-5 py-2.5 text-sm font-extrabold text-[#14261B] transition hover:bg-[#E8F5EC]"
            >
              Back to store
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <ProductDetailContent product={product} />;
}

function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen bg-[#f4f6f5]">
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="aspect-square w-full animate-pulse rounded-3xl bg-white/80" />
          </div>
          <div className="space-y-4 lg:col-span-7">
            <div className="h-6 w-32 animate-pulse rounded-full bg-white/80" />
            <div className="h-10 w-3/4 animate-pulse rounded-xl bg-white/80" />
            <div className="h-24 w-full animate-pulse rounded-2xl bg-white/80" />
            <div className="h-40 w-full animate-pulse rounded-2xl bg-white/80" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductDetailContent({ product }: { product: StoreProduct }) {
  const router = useRouter();
  const savedIds = useExploreStore((state) => state.savedIds);
  const toggleSave = useExploreStore((state) => state.toggleSave);
  const recordRecent = useExploreStore((state) => state.recordRecent);

  const [copiedShare, setCopiedShare] = useState(false);
  const [showScoreInfo, setShowScoreInfo] = useState(false);
  const [showHowWeScore, setShowHowWeScore] = useState(false);

  const { data: betterAlternative } = useProductDetailQuery(
    product.betterAlternativeId ?? "",
  );
  const { data: relatedProducts = [] } = useRelatedProductsQuery(product, 9);
  const similarRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateSimilarArrows = () => {
    const el = similarRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateSimilarArrows();
    window.addEventListener("resize", updateSimilarArrows);
    return () => window.removeEventListener("resize", updateSimilarArrows);
  }, [relatedProducts.length]);

  const scrollSimilar = (dir: -1 | 1) => {
    similarRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  const isSaved = savedIds.includes(product.id);
  const gradeMeta = getGradeMeta(product.grade);
  const showBuyLinks = canShowBuyLinks(product.grade);

  useEffect(() => {
    void useExploreStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    recordRecent(product.id);
  }, [product.id, recordRecent]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.isUnscored
            ? `${product.name} — FactsScan`
            : `${product.name} — FactsScan Score ${product.score}/100`,
          text: product.isUnscored
            ? `${product.brand} ${product.name} on FactsScan.`
            : `${product.brand} ${product.name} scored ${product.score}/100 (Grade ${product.grade}) on FactsScan.`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fall back to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const nutritionCards = [
    {
      label: "Energy",
      value: `${product.nutritionPer100g.energyKcal} kcal`,
      good: false,
    },
    {
      label: "Protein",
      value: `${product.nutritionPer100g.proteinG} g`,
      good: product.nutritionPer100g.proteinG >= 10,
    },
    {
      label: "Sugar",
      value: `${product.nutritionPer100g.sugarG} g`,
      good: product.nutritionPer100g.sugarG <= 5,
    },
    {
      label: "Fibre",
      value: `${product.nutritionPer100g.fibreG} g`,
      good: product.nutritionPer100g.fibreG >= 5,
    },
    {
      label: "Sat. fat",
      value: `${product.nutritionPer100g.satFatG} g`,
      good: product.nutritionPer100g.satFatG <= 3,
    },
    {
      label: "Sodium",
      value: `${product.nutritionPer100g.sodiumMg} mg`,
      good: product.nutritionPer100g.sodiumMg <= 140,
    },
  ];

  return (
    <main className="w-full flex-1 bg-white pb-16">
      {/* Hero Product Overview */}
      <section className="mx-auto max-w-[1248px] px-4 pt-5 sm:px-6 sm:pt-8 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[501px_minmax(0,1fr)] xl:gap-10">
          {/* Left: Breadcrumb + Square Product Stage */}
          <ProductDetailStage
            product={product}
            isSaved={isSaved}
            copiedShare={copiedShare}
            onToggleSave={() => toggleSave(product.id)}
            onShare={handleShare}
          />

          {/* Right: Score, Warnings, Barcode & App Bar */}
          <div className="min-w-0 lg:pt-8">
            <Link
              href={ROUTES.store.root}
              className="inline-flex items-center gap-1 text-sm font-extrabold text-[#00843A] hover:underline"
            >
              <span>{product.brand}</span>
              <span aria-hidden="true">›</span>
            </Link>

            <h1 className="mt-[6px] text-[24px] font-black leading-[1.1] tracking-[-0.02em] text-[#14261B] sm:text-[32px] lg:text-[36px] xl:text-[40px]">
              {product.name}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-[13.5px] font-bold text-[#4A5E52]">
              <span>{product.weight} pack</span>
              <span>·</span>
              <span>{product.category}</span>
              {product.isSwadeshi && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#F59E0B]/30 bg-[#FEF3C7]/70 px-2.5 py-0.5 text-[11px] font-extrabold text-[#92400E]">
                    <span aria-hidden="true">🇮🇳</span> स्वदेशी
                  </span>
                </>
              )}
            </div>

            {/* Score & Grade Ribbon Row */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#EEF3F0] py-4">
              <div className="flex items-center gap-4">
                {/* Grade Ribbon Flag */}
                {!product.isUnscored && (
                  <button
                    type="button"
                    onClick={() => setShowScoreInfo(true)}
                    className="flex min-h-[54px] w-[44px] shrink-0 cursor-pointer flex-col items-center pb-3 pt-1.5 text-white shadow-xs transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: gradeMeta.bgColor,
                      clipPath:
                        "polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)",
                    }}
                    aria-label={`Grade ${product.grade} — View how we score`}
                  >
                    <span className="rounded-[2px] bg-white px-1 py-[0.5px] text-[7.5px] font-black uppercase tracking-[0.04em] text-[#14261B]">
                      GRADE
                    </span>
                    <span className="mt-0.5 text-[20px] font-black leading-none">
                      {product.grade}
                    </span>
                  </button>
                )}

                {product.isUnscored ? (
                  <span className="text-[15px] font-extrabold text-[#4A5E52]">
                    Not rated yet
                  </span>
                ) : (
                  <>
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: gradeMeta.dotColor }}
                      aria-hidden="true"
                    />

                    <div>
                      <div className="flex items-baseline gap-0.5 leading-none">
                        <span className="text-[22px] font-black text-[#14261B]">
                          {product.score}
                        </span>
                        <span className="text-sm font-bold text-[#4A5E52]">
                          /100
                        </span>
                      </div>
                      <span className="mt-0.5 block text-[12.5px] font-bold text-[#4A5E52]">
                        {product.verdict}
                      </span>
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setShowHowWeScore(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#00843A]/25 bg-[#00843A]/8 px-3.5 py-1.5 text-[13px] font-bold text-[#00843A] transition hover:border-[#00843A]/40 hover:bg-[#00843A]/15"
                >
                  <InfoIcon className="h-4 w-4" />
                  <span>How we score</span>
                </button>
              </div>
            </div>

            {showHowWeScore && (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="how-warnings-work-title"
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4"
                onClick={() => setShowHowWeScore(false)}
              >
                <div
                  className="relative max-h-[90dvh] w-full max-w-[460px] overflow-y-auto rounded-[16px] bg-white px-4 pb-6 pt-3.5 shadow-xl sm:rounded-[18px] sm:px-7 sm:pb-8 sm:pt-5"
                  style={{ fontFamily: '"Red Hat Display", sans-serif' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="mb-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowHowWeScore(false)}
                      aria-label="Close"
                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-[#E52E04] text-white transition-opacity hover:opacity-90 sm:h-8 sm:w-8"
                    >
                      <svg
                        viewBox="0 0 16 16"
                        className="h-3.5 w-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      >
                        <path d="M4 4l8 8M12 4l-8 8" />
                      </svg>
                    </button>
                  </div>

                  <h3
                    id="how-warnings-work-title"
                    className="mb-4 mt-0 text-center text-[16px] font-bold leading-[1.3] text-[#111111] sm:mb-5 sm:text-[18px]"
                  >
                    How These Warnings Work
                  </h3>

                  <div className="space-y-3 text-[13px] font-medium leading-[1.55] text-[#555558] sm:space-y-4 sm:text-[14px]">
                    <p className="m-0">
                      FactsScan checks nutrients against defined limits per
                      100g/100ml. A warning highlights a specific nutrient to be
                      mindful of and does not mean the entire product is
                      unhealthy.
                    </p>
                    <p className="m-0">
                      These warnings can help you make informed choices and
                      manage your risk of lifestyle-related conditions.
                    </p>
                    <p className="m-0">
                      <strong className="font-bold text-[#111111]">
                        Reference:
                      </strong>{" "}
                      General adult reference values based on FSSAI/ICMR
                      guidelines. Individual nutritional needs may vary.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {showScoreInfo && (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="score-info-title"
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4"
                onClick={() => setShowScoreInfo(false)}
              >
                <div
                  className="relative max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-[16px] bg-white px-4 pb-6 pt-4 shadow-xl sm:rounded-[18px] sm:px-6 sm:pb-7 sm:pt-5"
                  style={{ fontFamily: '"Red Hat Display", sans-serif' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="mb-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowScoreInfo(false)}
                      aria-label="Close"
                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-[#E52E04] text-white transition-opacity hover:opacity-90"
                    >
                      <svg
                        viewBox="0 0 16 16"
                        className="h-3.5 w-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      >
                        <path d="M4 4l8 8M12 4l-8 8" />
                      </svg>
                    </button>
                  </div>

                  <h3
                    id="score-info-title"
                    className="mb-4 mt-0 text-center text-[16px] font-bold leading-[1.3] text-[#111111] sm:mb-5 sm:text-[18px]"
                  >
                    How Does the FactsScan Scoring System Works?
                  </h3>

                  <div className="mb-5">
                    <h4 className="mb-2.5 text-[15px] font-bold text-[#111111]">
                      FactsScan Scoring
                    </h4>
                    <ul className="mb-3 list-disc space-y-1.5 pl-5 text-[14px] font-medium text-[#666669]">
                      <li>Nutritional value (60%)</li>
                      <li>Presence of additives (20%)</li>
                      <li>Processing Level (20%)</li>
                    </ul>
                    <p className="m-0 text-[13px] font-medium italic leading-[1.45] text-[#666669]">
                      * Some products may be scored using a different algorithm
                      due to their nature.
                    </p>
                  </div>

                  <div className="mb-5">
                    <h4 className="mb-3 text-[15px] font-bold text-[#111111]">
                      Scoring Scale
                    </h4>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-2.5">
                      {[
                        {
                          grade: "A",
                          label: "Excellent",
                          bg: "bg-[#EAF8EF]",
                          image: "/images/grades/grade-a.png",
                        },
                        {
                          grade: "B",
                          label: "Good",
                          bg: "bg-[#EAF8EF]",
                          image: "/images/grades/grade-b.png",
                        },
                        {
                          grade: "C",
                          label: "Moderate",
                          bg: "bg-[#FEF9E7]",
                          image: "/images/grades/grade-c.png",
                        },
                        {
                          grade: "D",
                          label: "Bad",
                          bg: "bg-[#FFF3E6]",
                          image: "/images/grades/grade-d.png",
                        },
                        {
                          grade: "E",
                          label: "Poor",
                          bg: "bg-[#FDEDEE]",
                          image: "/images/grades/grade-e.png",
                        },
                      ].map((item) => (
                        <div
                          key={item.grade}
                          className={`flex flex-col items-center justify-center rounded-xl px-1.5 py-2.5 text-center ${item.bg}`}
                        >
                          <img
                            src={item.image}
                            alt={`Grade ${item.grade}`}
                            className="mb-1.5 h-11 w-11 object-contain sm:h-14 sm:w-14"
                          />
                          <span className="text-[11px] font-semibold text-[#333336]">
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-[13.5px] font-medium leading-[1.45] text-[#666669]">
                      The product score ranges from 0 to 100, with grades from A
                      to E for easy understanding.
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#EAF8EF] p-3.5 sm:p-4">
                    <div className="mb-2 flex items-center gap-2 text-[#111111]">
                      <InfoIcon className="h-4 w-4 shrink-0" />
                      <span className="text-[14.5px] font-bold">Disclaimer</span>
                    </div>
                    <p className="m-0 text-[13px] font-medium leading-[1.55] text-[#555558]">
                      Our ratings are based on product labels and publicly
                      available information. Since formulations and data may
                      change over time, we recommend verifying details for
                      important decisions. The terms &apos;excellent,&apos;
                      &apos;good,&apos; &apos;moderate,&apos; &apos;bad,&apos;
                      and &apos;poor&apos; describe the rating, not the product
                      itself. FactsScan continuously improves its algorithms to
                      provide the most accurate and up-to-date information.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Warnings + Barcode + App CTA */}
            <ProductWarningOctagons product={product} />
          </div>
        </div>
      </section>

      {/* Highlights & FAQ Tabs */}
      <ProductHighlightsTabs product={product} />

      {/* Healthier Swap (C/D/E) */}
      {!showBuyLinks && betterAlternative && (
        <section className="mx-auto mt-8 max-w-[1248px] px-4 sm:px-6">
          <div className="rounded-2xl border border-[#CFE5D7] bg-[#F4FBF6] p-4 sm:rounded-[24px] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white p-1.5 shadow-2xs">
                  <ProductPackThumbnail product={betterAlternative} size="sm" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-[#00843A] px-2.5 py-0.5 text-[10.5px] font-black uppercase tracking-wider text-white">
                    Healthier swap
                  </span>
                  <h2 className="mt-1 text-base font-black text-[#14261B] sm:text-lg">
                    {betterAlternative.name}
                  </h2>
                  <p className="text-xs font-bold text-[#4A5E52]">
                    {betterAlternative.brand} · Score{" "}
                    <span className="text-[#00843A]">
                      {betterAlternative.score}/100
                    </span>{" "}
                    (Grade {betterAlternative.grade}) vs {product.score}/100
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  router.push(ROUTES.store.product(betterAlternative.id))
                }
                className="w-full cursor-pointer rounded-xl bg-[#00843A] px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#0A5C2B] sm:w-auto"
              >
                View better swap →
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Similar Products */}
      {relatedProducts.length > 0 && (
        <section className="mx-auto mt-10 max-w-[1248px] px-4 sm:px-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-[18px] font-black text-[#14261B] sm:text-[20px]">
              Recommended Products
            </h2>
            <Link
              href={ROUTES.store.root}
              className="shrink-0 text-sm font-extrabold text-[#00843A] hover:underline"
            >
              View all
            </Link>
          </div>

          {/* Carousel with prev/next arrows on its edges (shown only when
              there is more to scroll in that direction). */}
          <div className="relative">
            <button
              type="button"
              onClick={() => scrollSimilar(-1)}
              aria-label="Scroll similar products left"
              tabIndex={canScrollLeft ? 0 : -1}
              aria-hidden={!canScrollLeft}
              className={`absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[#DCE5DF] bg-white/95 text-[#14261B] shadow-[0_6px_18px_rgba(20,38,27,0.16)] backdrop-blur transition hover:bg-[#EAF7EF] left-1 sm:-left-5 ${
                canScrollLeft ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => scrollSimilar(1)}
              aria-label="Scroll similar products right"
              tabIndex={canScrollRight ? 0 : -1}
              aria-hidden={!canScrollRight}
              className={`absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[#DCE5DF] bg-white/95 text-[#14261B] shadow-[0_6px_18px_rgba(20,38,27,0.16)] backdrop-blur transition hover:bg-[#EAF7EF] right-1 sm:-right-5 ${
                canScrollRight ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>

            <div
              ref={similarRef}
              onScroll={updateSimilarArrows}
              className="flex gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {relatedProducts.map((rel) => (
                <div
                  key={rel.id}
                  className="w-[220px] shrink-0 sm:w-[270px] lg:w-[290px]"
                >
                  <ProductCard
                    product={rel}
                    onSelect={(p) => router.push(ROUTES.store.product(p.id))}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
