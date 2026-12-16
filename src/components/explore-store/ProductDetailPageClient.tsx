"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ROUTES } from "@/lib/routes";
import ProductCard from "./ProductCard";
import ProductPackThumbnail from "./ProductPackThumbnail";
import {
  canShowBuyLinks,
  getGradeMeta,
} from "./storeService";
import { StoreProduct } from "./types";
import { recordRecentProduct, useSavedProducts } from "./useSavedProducts";
import {
  useProductDetailQuery,
  useRelatedProductsQuery,
} from "./useStoreQueries";

interface ProductDetailPageClientProps {
  product: StoreProduct;
}

export default function ProductDetailPageClient({
  product: initialProduct,
}: ProductDetailPageClientProps) {
  const router = useRouter();
  const { savedIds, toggleSave } = useSavedProducts();
  const [copied, setCopied] = useState(false);

  const { data: queriedProduct } = useProductDetailQuery(
    initialProduct.id,
    initialProduct
  );
  const product = queriedProduct ?? initialProduct;
  const { data: betterAlternative } = useProductDetailQuery(
    product.betterAlternativeId ?? ""
  );
  const { data: relatedProducts = [] } = useRelatedProductsQuery(product, 4);

  const isSaved = savedIds.includes(product.id);
  const gradeMeta = getGradeMeta(product.grade);
  const showBuyLinks = canShowBuyLinks(product.grade);

  useEffect(() => {
    recordRecentProduct(product.id);
  }, [product.id]);

  const handleToggleSave = () => {
    toggleSave(product.id);
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} — FactsScan Score ${product.score}/100`,
          text: `${product.brand} ${product.name} scored ${product.score}/100 (Grade ${product.grade}) on FactsScan.`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fall back to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleScrollToCompare = () => {
    const el = document.getElementById("compare-and-related");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Circular ring math for score indicator
  const ringRadius = 36;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (product.score / 100) * ringCircumference;

  const nutritionCards = [
    {
      label: "Energy",
      value: `${product.nutritionPer100g.energyKcal} kcal`,
      highlight: false,
    },
    {
      label: "Sugar",
      value: `${product.nutritionPer100g.sugarG} g`,
      highlight: product.nutritionPer100g.sugarG <= 5,
    },
    {
      label: "Sat. fat",
      value: `${product.nutritionPer100g.satFatG} g`,
      highlight: false,
    },
    {
      label: "Sodium",
      value: `${product.nutritionPer100g.sodiumMg} mg`,
      highlight: false,
    },
    {
      label: "Protein",
      value: `${product.nutritionPer100g.proteinG} g`,
      highlight: product.nutritionPer100g.proteinG >= 10,
    },
    {
      label: "Fibre",
      value: `${product.nutritionPer100g.fibreG} g`,
      highlight: product.nutritionPer100g.fibreG >= 5,
    },
  ];

  return (
    <main className="min-h-screen w-full flex-1 bg-white">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-[#EEF2EF] bg-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 py-3 sm:px-6 md:px-8 lg:px-12 2xl:max-w-[1400px]">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm"
          >
            <Link
              href={ROUTES.store.root}
              className="shrink-0 font-semibold text-[#4A5E52] transition hover:text-[#007A37]"
            >
              Explore Store
            </Link>
            <span className="text-[#9CA3AF]" aria-hidden="true">
              ›
            </span>
            <span className="shrink-0 font-medium text-[#4A5E52]">
              {product.category}
            </span>
            <span className="text-[#9CA3AF]" aria-hidden="true">
              ›
            </span>
            <span className="truncate font-bold text-[#14261B]">
              {product.name}
            </span>
          </nav>

          <Link
            href={ROUTES.store.basket}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#E8F5EC] px-3 py-1.5 text-xs font-bold text-[#0D5E33] transition hover:bg-[#D8EFE0] sm:gap-2 sm:px-4"
          >
            <span aria-hidden="true">🧺</span>
            <span>My basket</span>
          </Link>
        </div>
      </div>

      {/* Main Open 2-Column Layout (responsive across mobile, tablet, desktop) */}
      <section className="mx-auto max-w-[1280px] px-4 py-5 sm:px-6 sm:py-8 md:px-8 lg:px-12 lg:py-10 2xl:max-w-[1400px]">
        <div className="grid grid-cols-1 items-start gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-12">
          {/* Left Column: Compact, Sticky Product Image Box */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <div
              className={`relative flex h-[250px] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#E5ECE7] p-5 sm:h-[320px] md:h-[360px] lg:h-[400px] ${
                product.isSponsored ? "bg-[#FEF5C8]/60" : "bg-[#EAF7EE]"
              }`}
            >
              {/* Top-Left: Veg + Swadeshi + Sponsored */}
              <div className="absolute left-4 top-4 flex items-center gap-2">
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-[4px] border border-[#007A37] bg-white"
                  title="Vegetarian"
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-[#007A37]" />
                </span>
                {product.isSwadeshi && (
                  <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-bold text-[#92400E]">
                    स्वदेशी
                  </span>
                )}
                {product.isSponsored && (
                  <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#92400E] shadow-2xs">
                    📢 Sponsored
                  </span>
                )}
              </div>

              {/* Top-Right: Grade Shield */}
              <Image
                src={`/images/grades/grade-${product.grade.toLowerCase()}.png`}
                alt={`Grade ${product.grade}`}
                width={48}
                height={50}
                className="absolute right-4 top-4 h-[50px] w-[48px] object-contain drop-shadow-xs"
              />

              {/* Centered Product Pack */}
              <div className="transition-transform duration-300 hover:scale-105">
                <ProductPackThumbnail product={product} size="xl" />
              </div>
            </div>

            {/* Subtle Metadata Pills Under Image */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#4A5E52]">
              <span className="rounded-full border border-[#E5ECE7] bg-[#FAFBF9] px-3 py-1.5">
                🔍 {product.scanCount.toLocaleString()} scans
              </span>
              <span className="rounded-full border border-[#E5ECE7] bg-[#FAFBF9] px-3 py-1.5">
                📦 {product.weight}
              </span>
              {product.noPalmOil && (
                <span className="rounded-full border border-[#D8EFE0] bg-[#EAF7EE] px-3 py-1.5 text-[#0D5E33]">
                  ✓ No palm oil
                </span>
              )}
            </div>
          </div>

          {/* Right Column: Image 1 Header Hierarchy + Image 2 Card Details */}
          <div className="lg:col-span-7">
            {/* Brand Pill (like CocoFresh® in Image 1) */}
            <span className="inline-block rounded-full bg-[#E8F5EC] px-3.5 py-1 text-xs font-bold text-[#0D5E33]">
              {product.brand}
            </span>

            {/* Product Title */}
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#14261B] sm:text-3xl lg:text-[36px]">
              {product.name}
            </h1>

            {/* Price & Weight Row */}
            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-extrabold text-[#14261B] sm:text-3xl">
                ₹{product.price}
              </span>
              <span className="rounded-full bg-[#F3F4F6] px-3 py-1 text-xs font-semibold text-[#4A5E52]">
                {product.weight} · {product.category}
              </span>
            </div>

            {/* Save / Compare / Share Buttons */}
            <div className="mt-5 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
              <button
                type="button"
                onClick={handleToggleSave}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold transition sm:px-4 sm:text-sm ${
                  isSaved
                    ? "border-[#F2DF8D] bg-[#FEF5C8] text-[#14261B]"
                    : "border-[#007A37] bg-white text-[#007A37] hover:bg-[#EAF7EE]"
                }`}
              >
                <span aria-hidden="true">{isSaved ? "♥" : "♡"}</span>
                <span>{isSaved ? "Saved" : "Save"}</span>
              </button>

              <button
                type="button"
                onClick={handleScrollToCompare}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#007A37] bg-white px-3 py-2 text-xs font-bold text-[#007A37] transition hover:bg-[#EAF7EE] sm:px-4 sm:text-sm"
              >
                <span aria-hidden="true">⇄</span>
                <span>Compare</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#007A37] bg-white px-3 py-2 text-xs font-bold text-[#007A37] transition hover:bg-[#EAF7EE] sm:px-4 sm:text-sm"
              >
                <span aria-hidden="true">↗</span>
                <span>{copied ? "Copied!" : "Share"}</span>
              </button>
            </div>

            {/* Score Ring + Verdict + Grade Shield */}
            <div className="mt-6 flex items-center justify-between gap-3 border-y border-[#EEF2EF] py-4 sm:gap-4 sm:py-5">
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center sm:h-22 sm:w-22">
                  <svg
                    className="h-20 w-20 -rotate-90 sm:h-22 sm:w-22"
                    viewBox="0 0 92 92"
                    aria-hidden="true"
                  >
                    <circle
                      cx="46"
                      cy="46"
                      r={ringRadius}
                      fill="none"
                      stroke="#E5E7EB"
                      strokeWidth="7.5"
                    />
                    <circle
                      cx="46"
                      cy="46"
                      r={ringRadius}
                      fill="none"
                      stroke={gradeMeta.dotColor}
                      strokeWidth="7.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <span className="absolute text-xl font-extrabold text-[#14261B] sm:text-2xl">
                    {product.score}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="text-lg font-extrabold text-[#14261B] sm:text-xl">
                    {product.verdict}
                  </div>
                  <div className="text-xs font-medium text-[#4A5E52] sm:text-sm">
                    {product.score} out of 100
                  </div>
                </div>
              </div>

              <Image
                src={`/images/grades/grade-${product.grade.toLowerCase()}.png`}
                alt={`Grade ${product.grade}`}
                width={50}
                height={52}
                className="h-[46px] w-[44px] shrink-0 object-contain sm:h-[52px] sm:w-[50px]"
              />
            </div>

            {/* Warnings & Why This Score (from Image 2) */}
            <div className="mt-5">
              <div className="flex flex-wrap gap-2">
                {product.warnings.length === 0 ? (
                  <span className="inline-flex items-center rounded-md bg-[#E8F8EE] px-3 py-1 text-xs font-bold text-[#0A6B30]">
                    No red warnings
                  </span>
                ) : (
                  product.warnings.map((warning) => (
                    <span
                      key={warning}
                      className="inline-flex items-center gap-1 rounded-md bg-[#E3262B] px-3 py-1 text-xs font-bold text-white"
                    >
                      <span aria-hidden="true">⚠</span>
                      <span>{warning}</span>
                    </span>
                  ))
                )}
              </div>

              {product.positives.length > 0 && (
                <div className="mt-4">
                  <h2 className="text-sm font-bold text-[#14261B]">
                    Why this score
                  </h2>
                  <ul className="mt-2.5 space-y-2">
                    {product.positives.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 text-sm font-medium text-[#1F2937]"
                      >
                        <span
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00A859] text-[11px] font-bold text-white"
                          aria-hidden="true"
                        >
                          ✓
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Nutrition per 100 g (from Image 2) */}
            <div className="mt-6">
              <h2 className="text-sm font-bold text-[#14261B]">
                Nutrition per 100 g
              </h2>
              <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {nutritionCards.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[#EDF2EE] bg-[#F9FBFA] p-3.5"
                  >
                    <dt className="text-xs font-medium text-[#6B7280]">
                      {item.label}
                    </dt>
                    <dd
                      className={`mt-1 text-base font-extrabold ${
                        item.highlight ? "text-[#007A37]" : "text-[#14261B]"
                      }`}
                    >
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* FactsScan App Callout (from Image 2) */}
            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#FEF5C8] p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="flex items-start gap-3">
                <span className="text-2xl leading-none" aria-hidden="true">
                  📱
                </span>
                <p className="text-xs leading-relaxed text-[#423815] sm:text-sm">
                  Full ingredient list, additive risk levels and{" "}
                  <strong className="font-bold text-[#14261B]">
                    your personal portion size
                  </strong>{" "}
                  are in the FactsScan app.
                </p>
              </div>
              <Link
                href="/#download"
                className="w-full shrink-0 rounded-full bg-[#007A37] px-5 py-2.5 text-center text-xs font-bold text-white transition hover:bg-[#00662E] sm:w-auto sm:text-sm"
              >
                Get the app
              </Link>
            </div>

            {/* Where to Buy (from Image 2) */}
            <div className="mt-6">
              <h2 className="text-sm font-bold text-[#14261B]">
                Where to buy
              </h2>

              {showBuyLinks &&
              product.buyLinks &&
              product.buyLinks.length > 0 ? (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {product.buyLinks.map((link) => (
                    <a
                      key={link.platform}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center justify-center rounded-xl border border-[#DCE5DF] bg-white px-3 py-3 text-center transition hover:border-[#007A37] hover:bg-[#F3FAF5]"
                    >
                      <span className="text-sm font-bold text-[#14261B]">
                        {link.platform}
                      </span>
                      <span className="mt-0.5 text-xs font-semibold text-[#007A37]">
                        ₹{link.price}
                      </span>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="mt-3 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4">
                  <p className="text-xs font-semibold text-[#991B1B] sm:text-sm">
                    Buy links are hidden for Grade C, D &amp; E products.
                  </p>
                  {betterAlternative && (
                    <div className="mt-3 flex flex-col justify-between gap-3 rounded-xl bg-white p-3.5 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wide text-[#007A37]">
                          Healthier swap (Grade {betterAlternative.grade})
                        </p>
                        <p className="text-sm font-bold text-[#14261B]">
                          {betterAlternative.name} · {betterAlternative.score}
                          /100
                        </p>
                      </div>
                      <Link
                        href={ROUTES.store.product(betterAlternative.id)}
                        className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#007A37] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#00662E]"
                      >
                        Inspect swap
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Disclaimer (from Image 2) */}
            <div className="mt-6 border-t border-[#EEF2EF] pt-4 text-xs leading-relaxed text-[#6B7280]">
              <p>
                Prices may vary by store. Some links may earn FactsScan a small
                commission. It never changes the score.
              </p>
              <p className="mt-1">
                Score from the nutrition label ·{" "}
                <Link
                  href="/#contact"
                  className="font-semibold text-[#007A37] underline underline-offset-2"
                >
                  Report a problem
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products / Compare Section */}
      {relatedProducts.length > 0 && (
        <section
          id="compare-and-related"
          className="border-t border-[#E5ECE7] bg-[#F8FBF9] py-12"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 md:px-8 lg:px-12 2xl:max-w-[1400px]">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-[#14261B] sm:text-2xl">
                  Compare in {product.category}
                </h2>
                <p className="mt-1 text-sm text-[#4A5E52]">
                  Other products in the same category ranked by FactsScan score.
                </p>
              </div>
              <Link
                href={ROUTES.store.root}
                className="text-sm font-bold text-[#007A37] hover:underline"
              >
                View all products →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {relatedProducts.map((related) => (
                <ProductCard
                  key={related.id}
                  product={related}
                  onSelect={(item) => router.push(ROUTES.store.product(item.id))}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
