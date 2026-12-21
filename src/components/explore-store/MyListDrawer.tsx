"use client";

import Link from "next/link";
import { useEffect } from "react";
import ProductPackThumbnail from "./ProductPackThumbnail";
import { getGradeMeta } from "./storeService";
import { StoreProduct } from "./types";

interface MyListDrawerProps {
  open: boolean;
  onClose: () => void;
  recentlyViewed: StoreProduct[];
  savedProducts: StoreProduct[];
  onSelectProduct: (product: StoreProduct) => void;
  onRemoveSaved: (productId: string) => void;
}

export default function MyListDrawer({
  open,
  onClose,
  recentlyViewed,
  savedProducts,
  onSelectProduct,
  onRemoveSaved,
}: MyListDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const referencePool =
    savedProducts.length > 0 ? savedProducts : recentlyViewed;
  const avgScore =
    referencePool.length > 0
      ? Math.round(
          referencePool.reduce((acc, p) => acc + p.score, 0) /
            referencePool.length
        )
      : 0;
  const goodCount = referencePool.filter(
    (p) => p.grade === "A" || p.grade === "B"
  ).length;
  const goodPercent =
    referencePool.length > 0
      ? Math.round((goodCount / referencePool.length) * 100)
      : 0;

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        open
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Right-to-Left Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="my-factscan-drawer-title"
        className={`absolute right-0 top-0 flex h-full w-full max-w-[400px] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EEF2F0] px-4 py-3 sm:px-5 sm:py-4">
          <h2
            id="my-factscan-drawer-title"
            className="text-xl font-extrabold text-[#0A5C2B]"
          >
            My FactsScan
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close My FactsScan"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE5DF] text-[#4A5E52] transition hover:border-[#007A37] hover:text-[#007A37]"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:space-y-6 sm:px-5 sm:py-5">
          {/* 3 Summary Stat Cards */}
          <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
            <div className="rounded-2xl border border-[#F2DF8D] bg-[#FFFDF4] p-2.5 sm:p-3">
              <p className="text-[11px] font-medium leading-tight text-[#4A5E52]">
                Your picks&apos; average score
              </p>
              <p className="mt-1.5 text-lg font-extrabold text-[#00843A] sm:mt-2">
                {avgScore}/100
              </p>
            </div>

            <div className="rounded-2xl border border-[#F2DF8D] bg-[#FFFDF4] p-2.5 sm:p-3">
              <p className="text-[11px] font-medium leading-tight text-[#4A5E52]">
                Good choices (A–B)
              </p>
              <p className="mt-1.5 text-lg font-extrabold text-[#14261B] sm:mt-2">
                {goodPercent}%
              </p>
            </div>

            <div className="rounded-2xl border border-[#F2DF8D] bg-[#FFFDF4] p-2.5 sm:p-3">
              <p className="text-[11px] font-medium leading-tight text-[#4A5E52]">
                Saved
              </p>
              <p className="mt-1.5 text-lg font-extrabold text-[#14261B] sm:mt-2">
                {savedProducts.length}
              </p>
            </div>
          </div>

          {/* Recently Viewed */}
          <div>
            <h3 className="text-sm font-extrabold text-[#14261B]">
              Recently viewed
            </h3>
            <div className="mt-2.5 grid grid-cols-4 gap-2 sm:mt-3 sm:gap-2.5">
              {recentlyViewed.slice(0, 8).map((product) => {
                const meta = getGradeMeta(product.grade);
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(product);
                      onClose();
                    }}
                    title={product.name}
                    className="group relative flex items-center justify-center rounded-xl border border-[#EEF2F0] bg-[#FAFBF9] p-0.5 transition hover:border-[#00A859] sm:p-1"
                  >
                    <ProductPackThumbnail product={product} size="sm" />
                    <span
                      className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded text-[9px] font-extrabold shadow-2xs"
                      style={{
                        backgroundColor: meta.bgColor,
                        color: meta.textColor,
                      }}
                    >
                      {product.grade}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* My Saved List */}
          <div>
            <h3 className="text-sm font-extrabold text-[#14261B]">
              My saved list
            </h3>

            {savedProducts.length === 0 ? (
              <div className="mt-2.5 rounded-2xl border border-dashed border-[#DCE5DF] bg-[#FAFBF9] p-4 text-xs text-[#6B7280]">
                Tap <strong className="text-[#14261B]">♡ Save</strong> on any
                product to build your list.
              </div>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {savedProducts.map((product) => {
                  const meta = getGradeMeta(product.grade);
                  return (
                    <li
                      key={product.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#EEF2F0] bg-[#FAFBF9] p-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectProduct(product);
                          onClose();
                        }}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <ProductPackThumbnail product={product} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#14261B]">
                            {product.name}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#4A5E52]">
                            <span
                              className="inline-block h-2 w-2 rounded-full"
                              style={{ backgroundColor: meta.dotColor }}
                            />
                            <span className="font-bold text-[#14261B]">
                              {product.score}/100
                            </span>
                            <span>{product.verdict}</span>
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveSaved(product.id)}
                        aria-label={`Remove ${product.name} from saved list`}
                        className="rounded-full p-1.5 text-[#6B7280] transition hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                      >
                        ✕
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Sticky Bottom CTA */}
        <div className="border-t border-[#EEF2F0] bg-white p-3.5 sm:p-5">
          <Link
            href="/get-app"
            onClick={onClose}
            className="flex h-[48px] w-full items-center justify-center rounded-full bg-[#00843A] text-sm font-bold text-white shadow-xs transition hover:bg-[#00662E]"
          >
            Sync with the FactsScan app
          </Link>
        </div>
      </aside>
    </div>
  );
}

