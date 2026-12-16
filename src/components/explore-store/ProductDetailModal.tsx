"use client";

import { useEffect } from "react";
import ProductPackThumbnail from "./ProductPackThumbnail";
import { canShowBuyLinks, getGradeMeta, getProductById } from "./storeService";
import { StoreProduct } from "./types";

interface ProductDetailModalProps {
  product: StoreProduct | null;
  onClose: () => void;
  onSelectProduct: (product: StoreProduct) => void;
  isSaved?: boolean;
  onToggleSave?: (productId: string) => void;
}

export default function ProductDetailModal({
  product,
  onClose,
  onSelectProduct,
  isSaved = false,
  onToggleSave,
}: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const gradeMeta = getGradeMeta(product.grade);
  const showBuyLinks = canShowBuyLinks(product.grade);
  const betterAlternative = getProductById(product.betterAlternativeId);

  const nutritionRows = [
    { label: "Energy", value: `${product.nutritionPer100g.energyKcal} kcal` },
    { label: "Protein", value: `${product.nutritionPer100g.proteinG} g` },
    { label: "Total Sugar", value: `${product.nutritionPer100g.sugarG} g` },
    { label: "Dietary Fibre", value: `${product.nutritionPer100g.fibreG} g` },
    { label: "Sat. Fat", value: `${product.nutritionPer100g.satFatG} g` },
    { label: "Sodium", value: `${product.nutritionPer100g.sodiumMg} mg` },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 rounded-full p-2 text-[#6B7280] transition hover:bg-[#F3F4F6] hover:text-[#111827]"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
            <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
          </svg>
        </button>

        {/* Header */}
        <div className="flex items-start gap-4 pr-8">
          <ProductPackThumbnail product={product} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-md px-2.5 py-0.5 text-xs font-extrabold"
                style={{
                  backgroundColor: gradeMeta.bgColor,
                  color: gradeMeta.textColor,
                }}
              >
                Grade {product.grade} · {product.score}/100
              </span>
              {product.isSponsored && (
                <span className="rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-semibold text-[#4B5563]">
                  Sponsored
                </span>
              )}
            </div>

            <h2
              id="product-modal-title"
              className="mt-2 text-lg font-extrabold text-[#111827]"
            >
              {product.name}
            </h2>
            <p className="text-sm text-[#6B7280]">
              {product.brand} · {product.weight} · {product.category}
            </p>
            <div className="mt-1 flex items-center gap-3">
              <p className="text-xs font-medium text-[#4B5563]">
                {product.scanCount.toLocaleString()} community scans
              </p>
              {onToggleSave && (
                <button
                  type="button"
                  onClick={() => onToggleSave(product.id)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold transition ${
                    isSaved
                      ? "border-[#F2DF8D] bg-[#FEF5C8] text-[#14261B]"
                      : "border-[#DCE5DF] bg-white text-[#4A5E52] hover:border-[#007A37] hover:text-[#007A37]"
                  }`}
                >
                  <span aria-hidden="true">{isSaved ? "♥" : "♡"}</span>
                  <span>{isSaved ? "Saved" : "Save"}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Highlights & Warnings */}
        {(product.positives.length > 0 || product.warnings.length > 0) && (
          <div className="mt-5 flex flex-wrap gap-2">
            {product.positives.map((item) => (
              <span
                key={item}
                className="rounded-full bg-[#E8F5EC] px-3 py-1 text-xs font-semibold text-[#0D5E33]"
              >
                ✓ {item}
              </span>
            ))}
            {product.warnings.map((warning) => (
              <span
                key={warning}
                className="rounded-full bg-[#FEF2F2] px-3 py-1 text-xs font-semibold text-[#B91C1C]"
              >
                ⚠ {warning}
              </span>
            ))}
          </div>
        )}

        {/* Nutrition per 100g */}
        <div className="mt-6 rounded-2xl border border-[#E5E7EB] bg-[#FAFBF9] p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#4B5563]">
            Nutrition per 100 g / 100 ml
          </h3>
          <dl className="mt-3 grid grid-cols-3 gap-3">
            {nutritionRows.map((row) => (
              <div
                key={row.label}
                className="rounded-xl bg-white p-2.5 shadow-2xs ring-1 ring-[#E5E7EB]"
              >
                <dt className="text-[11px] text-[#6B7280]">{row.label}</dt>
                <dd className="mt-0.5 text-sm font-bold text-[#111827]">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Buy links (only A & B) or Better Alternative */}
        <div className="mt-6">
          {showBuyLinks && product.buyLinks && product.buyLinks.length > 0 ? (
            <div>
              <p className="text-xs font-semibold text-[#0D5E33]">
                Verified Grade {product.grade} pick — available from:
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.buyLinks.map((link) => (
                  <a
                    key={link.platform}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#007A37] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#00662E]"
                  >
                    <span>Buy on {link.platform}</span>
                    <span className="opacity-85">₹{link.price}</span>
                  </a>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4">
              <p className="text-xs font-semibold text-[#991B1B]">
                Buy links are hidden for Grade C, D &amp; E products.
              </p>
              {betterAlternative && (
                <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl bg-white p-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#007A37]">
                      Healthier swap (Grade {betterAlternative.grade})
                    </p>
                    <p className="text-sm font-bold text-[#111827]">
                      {betterAlternative.name} · {betterAlternative.score}/100
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(betterAlternative)}
                    className="shrink-0 rounded-lg bg-[#007A37] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#00662E]"
                  >
                    Inspect swap
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

