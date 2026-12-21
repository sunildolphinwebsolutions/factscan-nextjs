"use client";

import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { buildWhatsAppShareUrl } from "./basketService";
import { BasketItem, FamilyMember } from "./basketTypes";

interface BasketSummaryCardProps {
  items: BasketItem[];
  member: FamilyMember;
  totalItems: number;
  totalPrice: number;
  currentScore: number;
  projectedScore: number;
  swapCount: number;
  flaggedCount: number;
  preferBestValue: boolean;
  onToggleBestValue: () => void;
  onApplyAllSwaps: () => void;
}

function getBasketScoreColor(score: number): string {
  if (score >= 70) return "#00843A";
  if (score >= 40) return "#E6B800";
  return "#DC2626";
}

export default function BasketSummaryCard({
  items,
  member,
  totalItems,
  totalPrice,
  currentScore,
  projectedScore,
  swapCount,
  flaggedCount,
  preferBestValue,
  onToggleBestValue,
  onApplyAllSwaps,
}: BasketSummaryCardProps) {
  const scoreColor = getBasketScoreColor(currentScore);
  const whatsappUrl = buildWhatsAppShareUrl(items, currentScore, totalPrice);

  return (
    <aside
      aria-label="Basket summary"
      className="h-fit rounded-3xl border-[1.5px] border-[#00A859] bg-white p-[20px] text-[17px] text-[#14261B] shadow-[0_10px_30px_rgba(13,94,51,0.08)] lg:sticky lg:top-[120px]"
    >
      <h2 className="text-[17px] font-extrabold text-[#14261B]">Basket score</h2>

      <div className="mt-2 flex items-baseline gap-1">
        <span
          className="text-[54.4px] font-extrabold leading-none"
          style={{ color: scoreColor }}
        >
          {currentScore}
        </span>
        <span className="text-sm font-bold text-[#4A5E52]">/100</span>
      </div>

      {/* Progress Bar */}
      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#EEF2F0]">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${currentScore}%`,
            backgroundColor: scoreColor,
          }}
        />
      </div>

      {swapCount > 0 ? (
        <>
          <p className="mt-3 text-sm font-medium text-[#4A5E52]">
            With {swapCount} {swapCount === 1 ? "swap" : "swaps"}:{" "}
            <strong className="font-extrabold text-[#00843A]">
              {projectedScore}/100
            </strong>
          </p>

          <button
            type="button"
            onClick={onApplyAllSwaps}
            className="mt-3.5 flex h-[50px] w-full items-center justify-center rounded-full bg-[#00843A] px-[24px] text-[16px] font-bold text-white shadow-xs transition hover:bg-[#00662E]"
          >
            Apply all {swapCount} {swapCount === 1 ? "swap" : "swaps"}
          </button>
        </>
      ) : (
        <p className="mt-3 text-sm font-bold text-[#00843A]">
          ✓ Your basket is already optimized!
        </p>
      )}

      {/* Breakdown Rows */}
      <dl className="mt-5 space-y-2.5 border-t border-[#EEF2F0] pt-4 text-[15px]">
        <div className="flex items-center justify-between">
          <dt className="text-[#4A5E52]">Items</dt>
          <dd className="font-extrabold text-[#14261B]">{totalItems}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-[#4A5E52]">Estimated total</dt>
          <dd className="font-extrabold text-[#14261B]">₹{totalPrice}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-[#4A5E52]">Flagged for {member.name}</dt>
          <dd
            className={`font-extrabold ${
              flaggedCount > 0 ? "text-[#DC2626]" : "text-[#00843A]"
            }`}
          >
            {flaggedCount}
          </dd>
        </div>
      </dl>

      {/* Best Value Swaps Toggle */}
      <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-2xl bg-[#FFF7CC] px-[12px] py-[10px] text-[17px] text-[#14261B]">
        <input
          type="checkbox"
          checked={preferBestValue}
          onChange={onToggleBestValue}
          className="mt-1 h-4 w-4 rounded border-[#D1D5DB] accent-[#00843A]"
        />
        <span>
          <span className="block text-sm font-bold text-[#14261B]">
            Best value swaps
          </span>
          <span className="block text-xs text-[#4A5E52]">
            Prefer the best score per rupee
          </span>
        </span>
      </label>

      {/* Action Buttons */}
      <div className="mt-4 space-y-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#00843A] bg-white px-[24px] text-[16px] font-bold text-[#00843A] transition hover:bg-[#E8F5EC]"
        >
          <span aria-hidden="true">📤</span>
          <span>Share on WhatsApp</span>
        </a>

        <Link
          href={ROUTES.store.root}
          className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#00843A] bg-white px-[24px] text-[16px] font-bold text-[#00843A] transition hover:bg-[#E8F5EC]"
        >
          <span aria-hidden="true">🛒</span>
          <span>Order online</span>
        </Link>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-[#6B7280]">
        Family checks are general guidance from the label, not medical advice.
      </p>
    </aside>
  );
}
