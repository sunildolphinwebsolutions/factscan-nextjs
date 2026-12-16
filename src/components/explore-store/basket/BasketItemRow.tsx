"use client";

import ProductPackThumbnail from "../ProductPackThumbnail";
import { getGradeMeta } from "../storeService";
import { StoreProduct } from "../types";
import { checkItemForMember, getSuggestedSwap } from "./basketService";
import { BasketItem, FamilyMember } from "./basketTypes";

interface BasketItemRowProps {
  item: BasketItem;
  member: FamilyMember;
  preferBestValue: boolean;
  onUpdateQty: (productId: string, delta: number) => void;
  onSwapProduct: (fromId: string, toProduct: StoreProduct) => void;
}

export default function BasketItemRow({
  item,
  member,
  preferBestValue,
  onUpdateQty,
  onSwapProduct,
}: BasketItemRowProps) {
  const { product, quantity } = item;
  const gradeMeta = getGradeMeta(product.grade);
  const memberCheck = checkItemForMember(product, member);
  const swap = getSuggestedSwap(product, preferBestValue);
  const scoreGain = swap ? swap.score - product.score : 0;

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DCE5DF] bg-white p-4 shadow-[0_2px_12px_rgba(13,94,51,0.03)] sm:flex-row sm:items-center">
      {/* Left: Thumbnail + Info */}
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#EEF9F1] p-1">
          <ProductPackThumbnail product={product} size="sm" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-bold text-[#14261B]">
            {product.name}
          </h3>
          <p className="mt-0.5 text-xs text-[#4A5E52]">
            {product.brand} · {product.weight} · ₹{product.price}
          </p>

          <div className="mt-1.5 flex items-center gap-2 text-xs">
            <span
              className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: gradeMeta.dotColor }}
              aria-hidden="true"
            />
            <span className="font-extrabold text-[#14261B]">
              {product.score}/100
            </span>
            <span className="text-[#4A5E52]">{product.verdict}</span>
          </div>

          <span
            className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              memberCheck.isFlagged
                ? "bg-[#FEF2F2] text-[#B91C1C]"
                : "bg-[#E8F5EC] text-[#0A6B30]"
            }`}
          >
            {memberCheck.isFlagged ? "⚠" : "✓"} {memberCheck.label}
          </span>
        </div>
      </div>

      {/* Middle: Quantity Stepper */}
      <div className="flex items-center gap-2.5 self-start sm:self-center">
        <button
          type="button"
          onClick={() => onUpdateQty(product.id, -1)}
          aria-label={`Decrease ${product.name} quantity`}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DCE5DF] bg-white text-sm font-bold text-[#14261B] transition hover:border-[#007A37] hover:text-[#007A37]"
        >
          −
        </button>
        <span className="w-5 text-center text-sm font-extrabold text-[#14261B]">
          {quantity}
        </span>
        <button
          type="button"
          onClick={() => onUpdateQty(product.id, 1)}
          aria-label={`Increase ${product.name} quantity`}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DCE5DF] bg-white text-sm font-bold text-[#14261B] transition hover:border-[#007A37] hover:text-[#007A37]"
        >
          +
        </button>
      </div>

      {/* Right: Swap Suggestion or Already Good */}
      <div className="sm:w-[215px] sm:shrink-0">
        {swap ? (
          <button
            type="button"
            onClick={() => onSwapProduct(product.id, swap)}
            className="w-full rounded-xl border border-dashed border-[#00A859]/60 bg-[#F4FBF6] p-3 text-left transition hover:border-[#007A37] hover:bg-[#E8F5EC]"
          >
            <p className="text-[11px] font-medium text-[#4A5E52]">Swap for</p>
            <p className="mt-0.5 truncate text-xs font-extrabold text-[#14261B]">
              {swap.name}
            </p>
            <div className="mt-1 flex items-center gap-1.5 text-[11px]">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: getGradeMeta(swap.grade).dotColor }}
                aria-hidden="true"
              />
              <span className="font-extrabold text-[#14261B]">
                {swap.score}/100
              </span>
              <span className="text-[#4A5E52]">{swap.verdict}</span>
            </div>
            <p className="mt-1 text-[11px] font-extrabold text-[#007A37]">
              +{scoreGain} score
            </p>
          </button>
        ) : (
          <p className="text-center text-xs font-medium text-[#6B7280] sm:text-left">
            Already a good pick
          </p>
        )}
      </div>
    </div>
  );
}

