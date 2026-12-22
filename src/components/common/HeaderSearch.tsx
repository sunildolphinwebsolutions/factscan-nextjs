"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROUTES } from "@/lib/routes";
import { useExploreStore } from "@/store/useExploreStore";
import {
  getAllStoreProducts,
  getGradeMeta,
  getProductImage,
} from "@/components/explore-store/storeService";
import {
  HealthGrade,
  StoreFilterTag,
  StoreProduct,
} from "@/components/explore-store/types";

interface HeaderSearchProps {
  variant: "inline" | "overlay";
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onNavigate?: () => void;
  autoFocus?: boolean;
}

const GRADE_TINT: Record<HealthGrade, string> = {
  A: "#EAF7EF",
  B: "#F1F8E6",
  C: "#FBF6E1",
  D: "#FDF0E6",
  E: "#FDECEC",
};

const QUICK_FILTERS: { label: string; tag: Exclude<StoreFilterTag, "all"> }[] = [
  { label: "High protein", tag: "high-protein" },
  { label: "Low sugar", tag: "low-sugar" },
  { label: "High fibre", tag: "high-fibre" },
  { label: "Millet picks", tag: "millet-picks" },
];

function formatScanCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(count >= 10000 ? 0 : 1)}k scans`;
  }
  return `${count} scans`;
}

function renderHighlightedText(text: string, query: string) {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "ig");
  const parts = text.split(regex);
  if (parts.length === 1) return text;

  const lower = trimmed.toLowerCase();
  return parts.map((part, idx) =>
    part.toLowerCase() === lower ? (
      <mark
        key={idx}
        className="rounded-[4px] bg-[#D8F3E3] px-0.5 font-extrabold text-[#064E26]"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export default function HeaderSearch({
  variant,
  inputRef: externalRef,
  onNavigate,
  autoFocus = false,
}: HeaderSearchProps) {
  const router = useRouter();
  const pathname = usePathname();
  const listboxId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const internalRef = useRef<HTMLInputElement>(null);
  const inputRef = externalRef ?? internalRef;

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(variant === "overlay");
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const setExploreFilters = useExploreStore((s) => s.setFilters);
  const setActiveTab = useExploreStore((s) => s.setActiveTab);

  const allProducts = useMemo(() => getAllStoreProducts(), []);

  const suggestions = useMemo<StoreProduct[]>(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return [...allProducts]
        .sort((a, b) => b.scanCount - a.scanCount)
        .slice(0, 4);
    }

    return allProducts
      .filter((p) => {
        const haystack = [
          p.name,
          p.brand,
          p.category,
          ...p.tags,
          ...p.positives,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(trimmed);
      })
      .sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(trimmed) ? 1 : 0;
        const bStarts = b.name.toLowerCase().startsWith(trimmed) ? 1 : 0;
        if (aStarts !== bStarts) return bStarts - aStarts;
        return b.score - a.score;
      })
      .slice(0, 5);
  }, [allProducts, query]);

  const trimmedQuery = query.trim();
  const showFooterAction = trimmedQuery.length > 0 && suggestions.length > 0;
  const totalOptions = suggestions.length + (showFooterAction ? 1 : 0);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus, inputRef]);

  useEffect(() => {
    if (!open || variant === "overlay") return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open, variant]);

  const navigateToStoreSearch = (value: string) => {
    setExploreFilters((prev) => ({
      ...prev,
      query: value.trim(),
      category: "All",
    }));
    setActiveTab("all-products");
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
    onNavigate?.();
    if (pathname !== ROUTES.store.root) {
      router.push(ROUTES.store.root);
    }
  };

  const navigateToQuickTag = (tag: Exclude<StoreFilterTag, "all">) => {
    setExploreFilters((prev) => ({
      ...prev,
      query: "",
      category: "All",
      tag,
    }));
    setActiveTab("all-products");
    setQuery("");
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
    onNavigate?.();
    if (pathname !== ROUTES.store.root) {
      router.push(ROUTES.store.root);
    }
  };

  const navigateToProduct = (product: StoreProduct) => {
    setOpen(false);
    setActiveIndex(-1);
    setQuery("");
    inputRef.current?.blur();
    onNavigate?.();
    router.push(ROUTES.store.product(product.id));
  };

  const clearQuery = () => {
    setQuery("");
    setActiveIndex(-1);
    setOpen(true);
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && activeIndex < suggestions.length) {
      navigateToProduct(suggestions[activeIndex]);
      return;
    }
    navigateToStoreSearch(query);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      if (totalOptions > 0) {
        setActiveIndex((prev) => (prev + 1) % totalOptions);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      if (totalOptions > 0) {
        setActiveIndex((prev) => (prev <= 0 ? totalOptions - 1 : prev - 1));
      }
    } else if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      if (variant === "overlay") {
        onNavigate?.();
      } else {
        inputRef.current?.blur();
      }
    }
  };

  const showDropdown = open && (suggestions.length > 0 || trimmedQuery.length > 0);
  const activeOptionId =
    activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined;
  const isInline = variant === "inline";

  return (
    <div
      ref={wrapperRef}
      className={
        isInline
          ? "relative hidden xl:block"
          : "relative mx-auto w-full max-w-[640px]"
      }
    >
      <form
        onSubmit={handleSubmit}
        role="search"
        className={`group flex items-center gap-2 rounded-full border transition-all duration-200 ${
          isInline
            ? `h-[40px] pr-1.5 pl-3.5 ${
                focused || open
                  ? "w-[310px] border-[#007A37]/65 bg-white shadow-[0_8px_24px_rgba(10,92,43,0.10),0_0_0_3px_rgba(0,122,55,0.10)] 2xl:w-[340px]"
                  : "w-[260px] border-[#D7E4DC] bg-[linear-gradient(180deg,#FAFDFB_0%,#F2F8F4_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(10,92,43,0.04)] hover:border-[#9ECBB0] hover:bg-white 2xl:w-[290px]"
              }`
            : `h-[44px] w-full pr-1.5 pl-3.5 ${
                focused
                  ? "border-[#007A37]/65 bg-white shadow-[0_0_0_3px_rgba(0,122,55,0.10)]"
                  : "border-[#D7E4DC] bg-[#F6FAF7]"
              }`
        }`}
      >
        {/* Leading Search Icon */}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`shrink-0 transition-colors duration-200 ${
            focused || open || query
              ? "text-[#007A37]"
              : "text-[#637B6D] group-hover:text-[#0A5C2B]"
          }`}
        >
          <circle cx="11" cy="11" r="7.5" />
          <path d="m20 20-3.8-3.8" />
        </svg>

        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          aria-autocomplete="list"
          aria-label="Search packaged foods"
          autoComplete="off"
          value={query}
          onFocus={() => {
            setFocused(true);
            setOpen(true);
          }}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(-1);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search foods, brands, grades..."
          className={`w-full min-w-0 bg-transparent font-medium text-[#14261B] placeholder:text-[#74887C] focus:outline-none [&::-webkit-search-cancel-button]:hidden ${
            isInline ? "text-[13.5px]" : "text-[14px]"
          }`}
        />

        {/* Clear Button when typing */}
        {query && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={clearQuery}
            aria-label="Clear search"
            className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6B7D72] transition-colors hover:bg-[#E9F2EC] hover:text-[#14261B]"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}

        {/* Shortcut Key Badge when empty on inline */}
        {isInline && !query && !focused && (
          <kbd
            aria-hidden="true"
            className="mr-0.5 inline-flex h-[22px] shrink-0 items-center justify-center rounded-md border border-[#D4E2D9] bg-white px-1.5 font-mono text-[10.5px] font-bold leading-none text-[#5F7568] shadow-[0_1px_0_#D4E2D9]"
          >
            /
          </kbd>
        )}

        {/* Green Submit Button (visible on overlay, or when typing/focused inline) */}
        {(!isInline || query || focused) && (
          <button
            type="submit"
            aria-label="Submit search"
            className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#007A37] text-white shadow-[0_2px_8px_rgba(0,122,55,0.24)] transition-all hover:bg-[#00662E] active:scale-95 ${
              isInline ? "h-7 w-7" : "h-8 w-8"
            }`}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </button>
        )}
      </form>

      {/* Rich Autocomplete Dropdown */}
      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Search suggestions"
          className={`z-30 overflow-hidden rounded-[20px] border border-[#D6E4DB] bg-white shadow-[0_20px_50px_rgba(10,92,43,0.16),0_4px_12px_rgba(10,92,43,0.06)] ${
            isInline
              ? "absolute top-full right-0 mt-2.5 w-[410px]"
              : "mt-2.5 w-full"
          }`}
        >
          {/* Quick Filter Chips when query is empty */}
          {!trimmedQuery && (
            <div className="border-b border-[#EEF4F0] bg-[#FAFDFB] px-3.5 py-3">
              <p className="mb-2 text-[10.5px] font-extrabold tracking-[0.08em] text-[#5F7568] uppercase">
                Quick filters
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_FILTERS.map((chip) => (
                  <button
                    key={chip.tag}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      navigateToQuickTag(chip.tag);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D8E7DD] bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#0A5C2B] transition-all hover:border-[#007A37] hover:bg-[#007A37] hover:text-white"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Section Heading */}
          <div className="flex items-center justify-between px-3.5 pt-2.5 pb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold tracking-[0.08em] text-[#5F7568] uppercase">
              {trimmedQuery ? (
                <>
                  Matching products
                  <span className="rounded-full bg-[#EDF8F1] px-1.5 py-0.5 text-[10px] font-extrabold text-[#007A37]">
                    {suggestions.length}
                  </span>
                </>
              ) : (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F97316]" aria-hidden="true" />
                  Most scanned products
                </>
              )}
            </span>
            {trimmedQuery && suggestions.length > 0 && (
              <span className="text-[10.5px] font-medium text-[#7A8F82]">
                Best matches
              </span>
            )}
          </div>

          {suggestions.length > 0 ? (
            <ul className="max-h-[320px] space-y-0.5 overflow-y-auto px-2 pb-2">
              {suggestions.map((product, index) => {
                const gradeMeta = getGradeMeta(product.grade);
                const isActive = index === activeIndex;
                const imageSrc = getProductImage(product);

                return (
                  <li
                    key={product.id}
                    id={`${listboxId}-opt-${index}`}
                    role="option"
                    aria-selected={isActive}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        navigateToProduct(product);
                      }}
                      className={`group/item flex w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors ${
                        isActive ? "bg-[#EDF8F1]" : "hover:bg-[#F5FAF7]"
                      }`}
                    >
                      {/* Product Thumbnail + Corner Grade Badge */}
                      <div
                        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-black/[0.04] p-1"
                        style={{ backgroundColor: GRADE_TINT[product.grade] }}
                      >
                        <img
                          src={imageSrc}
                          alt=""
                          className="h-full w-full object-contain mix-blend-multiply transition-transform duration-200 group-hover/item:scale-105"
                          loading="lazy"
                        />
                        <span
                          className="absolute -right-1 -bottom-1 flex h-[18px] w-[18px] items-center justify-center rounded-md text-[10px] font-black shadow-xs ring-2 ring-white"
                          style={{
                            backgroundColor: gradeMeta.bgColor,
                            color: gradeMeta.textColor,
                          }}
                          title={`Grade ${product.grade} — ${gradeMeta.label}`}
                        >
                          {product.grade}
                        </span>
                      </div>

                      {/* Name + Metadata */}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-bold leading-snug text-[#14261B]">
                          {renderHighlightedText(product.name, trimmedQuery)}
                        </p>
                        <p className="mt-0.5 truncate text-[11.5px] font-medium text-[#64796C]">
                          {renderHighlightedText(product.brand, trimmedQuery)}
                          <span className="mx-1.5 text-[#C1D0C7]">&middot;</span>
                          {product.category}
                          {!trimmedQuery && (
                            <>
                              <span className="mx-1.5 text-[#C1D0C7]">&middot;</span>
                              {formatScanCount(product.scanCount)}
                            </>
                          )}
                        </p>
                      </div>

                      {/* Score Pill */}
                      <div className="flex shrink-0 flex-col items-end">
                        <span
                          className="inline-flex items-baseline gap-0.5 rounded-lg px-2 py-1 text-[12px] font-black leading-none"
                          style={{
                            backgroundColor: GRADE_TINT[product.grade],
                            color: gradeMeta.bgColor,
                          }}
                        >
                          {product.score}
                          <span className="text-[9.5px] font-bold text-[#64796C]">
                            /100
                          </span>
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center px-5 py-7 text-center">
              <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F2F7F4] text-[#64796C]">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7.5" />
                  <path d="m20 20-3.8-3.8" />
                </svg>
              </div>
              <p className="text-[13.5px] font-bold text-[#14261B]">
                No matches for &ldquo;{trimmedQuery}&rdquo;
              </p>
              <p className="mt-1 text-[12px] text-[#6B7D72]">
                Try searching by brand, category, or tag like &ldquo;oats&rdquo; or &ldquo;low sugar&rdquo;.
              </p>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  navigateToStoreSearch("");
                }}
                className="mt-3.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#007A37] px-3.5 py-1.5 text-[12px] font-bold text-white transition hover:bg-[#00662E]"
              >
                Browse all products
                <span aria-hidden="true">&rarr;</span>
              </button>
            </div>
          )}

          {/* View All Footer Action (when searching) */}
          {showFooterAction && (
            <div className="border-t border-[#EEF4F0] p-1.5">
              <button
                type="button"
                id={`${listboxId}-opt-${suggestions.length}`}
                role="option"
                aria-selected={activeIndex === suggestions.length}
                onMouseEnter={() => setActiveIndex(suggestions.length)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  navigateToStoreSearch(trimmedQuery);
                }}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-[12.5px] font-bold transition-colors ${
                  activeIndex === suggestions.length
                    ? "bg-[#EDF8F1] text-[#007A37]"
                    : "text-[#0A5C2B] hover:bg-[#F5FAF7]"
                }`}
              >
                <span className="truncate">
                  View all results for &ldquo;{trimmedQuery}&rdquo;
                </span>
                <span
                  aria-hidden="true"
                  className="ml-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6F4EB] text-[12px] text-[#007A37]"
                >
                  &rarr;
                </span>
              </button>
            </div>
          )}

          {/* Subtle Keyboard Hint Bar */}
          <div className="hidden items-center justify-between border-t border-[#EEF4F0] bg-[#FAFDFB] px-3.5 py-2 text-[10.5px] font-medium text-[#708578] sm:flex">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded border border-[#D7E4DC] bg-white px-1 py-0.5 font-mono text-[9.5px] font-bold text-[#4F6558]">
                  &uarr;&darr;
                </kbd>
                navigate
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded border border-[#D7E4DC] bg-white px-1 py-0.5 font-mono text-[9.5px] font-bold text-[#4F6558]">
                  &crarr;
                </kbd>
                select
              </span>
            </div>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[#D7E4DC] bg-white px-1 py-0.5 font-mono text-[9.5px] font-bold text-[#4F6558]">
                esc
              </kbd>
              close
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
