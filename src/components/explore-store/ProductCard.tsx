"use client";

import Image from "next/image";
import ProductPackThumbnail from "./ProductPackThumbnail";
import { canShowBuyLinks, getGradeMeta, getProductById } from "./storeService";
import { StoreProduct } from "./types";

interface ProductCardProps {
  product: StoreProduct;
  onSelect: (product: StoreProduct) => void;
}

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  const gradeMeta = getGradeMeta(product.grade);
  const showBuyLinks = canShowBuyLinks(product.grade);
  const betterAlternative = getProductById(product.betterAlternativeId);

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_4px_14px_rgba(13,94,51,0.04)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_26px_rgba(0,122,55,0.1)] ${product.isSponsored
        ? "border-[#F2DF8D]"
        : "border-[#DCE5DF] hover:border-[#00A859]"
        }`}
    >
      {/* Top Visual Stage */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        className={`relative flex min-h-[146px] w-full items-center justify-center p-4 text-left ${product.isSponsored ? "bg-[#FEF5C8]/70" : "bg-[#EAF7EE]"
          }`}
      >
        {/* Top-Left: Veg Symbol + Swadeshi Badge */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span
            className="flex h-4 w-4 items-center justify-center rounded-[3px] border border-[#007A37] bg-white"
            title="Vegetarian"
          >
            <span className="h-2 w-2 rounded-full bg-[#007A37]" />
          </span>

          {product.isSwadeshi && (
            <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10.5px] font-bold text-[#92400E]">
              स्वदेशी
            </span>
          )}
        </div>

        {/* Top-Right: Official Grade Shield Image */}
        <Image
          src={`/images/grades/grade-${product.grade.toLowerCase()}.png`}
          alt={`Grade ${product.grade}`}
          width={44}
          height={46}
          className="absolute right-3 top-3 h-[46px] w-[44px] object-contain drop-shadow-xs"
        />

        {/* Product Pack */}
        <div className="transition-transform duration-200 group-hover:scale-105">
          <ProductPackThumbnail product={product} size="lg" />
        </div>

        {/* Sponsored Pill */}
        {product.isSponsored && (
          <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-bold text-[#92400E] shadow-2xs">
            <span aria-hidden="true">📢</span>
            Sponsored
          </span>
        )}
      </button>

      {/* Bottom Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          {/* div.meta: 12.8px #4A5E52 */}
          <div className="truncate text-[12.8px] font-medium text-[#4A5E52]">
            {product.brand} · {product.weight} · ₹{product.price}
          </div>

          {/* h3: 16.8px #14261B */}
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="mt-1 block w-full text-left"
          >
            <h3 className="line-clamp-1 text-[16.8px] font-bold leading-snug text-[#14261B] transition-colors group-hover:text-[#0D5E33]">
              {product.name}
            </h3>
          </button>

          {/* div.score: 17px #14261B with vertical divider */}
          <div className="mt-2 flex items-center gap-2 text-[17px] text-[#14261B]">
            <span
              className="inline-block h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: gradeMeta.dotColor }}
              aria-hidden="true"
            />
            <span className="font-extrabold">{product.score}/100</span>
            <span className="h-3.5 w-px bg-[#D5E2DA]" aria-hidden="true" />
            <span className="text-[15px] font-medium text-[#4A5E52]">
              {product.verdict}
            </span>
          </div>

          {/* div.fop: em pills (3px 8px padding, 10.88px) */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {product.warnings.length === 0 ? (
              <em className="not-italic inline-block rounded-md bg-[#E8F8EE] px-[8px] py-[3px] text-[10.88px] font-bold text-[#0A6B30]">
                No red warnings
              </em>
            ) : (
              product.warnings.map((warning) => (
                <em
                  key={warning}
                  className="not-italic inline-block rounded-md bg-[#E3262B] px-[8px] py-[3px] text-[10.88px] font-bold text-white"
                >
                  {warning}
                </em>
              ))
            )}
          </div>
        </div>

        {/* Footer Action: span.act (14.4px, 6px top padding) */}
        <div className="mt-3.5 border-t border-[#EEF2F0]">
          {showBuyLinks ? (
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="inline-flex items-center gap-1.5 pt-[6px] text-[14.4px] font-bold text-[#00843A] transition hover:text-[#00662E]"
            >
              <span aria-hidden="true">🛒</span>
              <span>Where to buy</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelect(betterAlternative ?? product)}
              className="inline-flex items-center gap-1.5 pt-[6px] text-[14.4px] font-bold text-[#B05A00] transition hover:opacity-80"
            >
              <span aria-hidden="true">🔁</span>
              <span>See better swaps</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
