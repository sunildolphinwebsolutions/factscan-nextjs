"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROUTES } from "@/lib/routes";
import { useExploreStore } from "@/store/useExploreStore";
import {
  getAllStoreProducts,
  getGradeMeta,
} from "@/components/explore-store/storeService";
import { StoreProduct } from "@/components/explore-store/types";

interface HeaderSearchProps {
  variant: "inline" | "overlay";
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onNavigate?: () => void;
  autoFocus?: boolean;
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
  const showFooterAction = trimmedQuery.length > 0;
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

  const navigateToProduct = (product: StoreProduct) => {
    setOpen(false);
    setActiveIndex(-1);
    setQuery("");
    inputRef.current?.blur();
    onNavigate?.();
    router.push(ROUTES.store.product(product.id));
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

  return (
    <div
      ref={wrapperRef}
      className={
        variant === "inline"
          ? "relative hidden xl:block"
          : "relative mx-auto w-full max-w-[640px]"
      }
    >
      <form
        onSubmit={handleSubmit}
        role="search"
        className={`flex items-center rounded-full border border-[#E0EAE3] bg-[#F5FAF7] pr-1.5 pl-3.5 transition-all hover:border-[#007A37]/35 focus-within:border-[#007A37]/60 focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(0,122,55,0.08)] ${
          variant === "inline" ? "h-[36px] w-[235px]" : "h-10 w-full"
        }`}
      >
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
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(-1);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search foods, brands..."
          className={`w-full min-w-0 bg-transparent font-medium text-[#14261B] placeholder:text-[#6B7D72] focus:outline-none [&::-webkit-search-cancel-button]:hidden ${
            variant === "inline" ? "text-[13px]" : "text-[13.5px]"
          }`}
        />

        {/* Shortcut Hint Chip on Inline Wide Search */}
        {variant === "inline" && !query && (
          <kbd
            aria-hidden="true"
            className="mr-1 inline-flex h-5 items-center rounded-md border border-[#D4E2D9] bg-white px-1.5 font-mono text-[10px] font-semibold text-[#6B7D72]"
          >
            /
          </kbd>
        )}

        <button
          type="submit"
          aria-label="Submit search"
          className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors ${
            variant === "inline"
              ? "h-6.5 w-6.5 text-[#007A37] hover:bg-[#007A37] hover:text-white"
              : "h-7.5 w-7.5 bg-[#007A37] text-white hover:bg-[#00662E]"
          }`}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7.5" />
            <path d="m20 20-3.8-3.8" />
          </svg>
        </button>
      </form>

      {/* Live Autocomplete Dropdown */}
      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Search suggestions"
          className={`z-30 overflow-hidden rounded-2xl border border-[#DCE8E0] bg-white shadow-[0_14px_36px_rgba(10,92,43,0.14)] ${
            variant === "inline"
              ? "absolute top-full right-0 mt-2 w-[340px]"
              : "mt-2 w-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#F0F5F2] px-3.5 py-2">
            <span className="text-[11px] font-bold tracking-wide text-[#6B7D72] uppercase">
              {trimmedQuery ? "Matching products" : "Most scanned"}
            </span>
            <span className="hidden text-[10.5px] font-medium text-[#8B9D92] sm:inline">
              ↑↓ navigate · Enter select
            </span>
          </div>

          {suggestions.length > 0 ? (
            <ul className="max-h-[300px] overflow-y-auto py-1">
              {suggestions.map((product, index) => {
                const gradeMeta = getGradeMeta(product.grade);
                const isActive = index === activeIndex;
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
                      className={`flex w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left transition-colors ${
                        isActive ? "bg-[#EDF8F1]" : "hover:bg-[#F6FAF7]"
                      }`}
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[13px] font-extrabold shadow-xs"
                        style={{
                          backgroundColor: gradeMeta.bgColor,
                          color: gradeMeta.textColor,
                        }}
                        title={`Grade ${product.grade} — ${gradeMeta.label}`}
                      >
                        {product.grade}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-bold text-[#14261B]">
                          {product.name}
                        </p>
                        <p className="truncate text-[11.5px] font-medium text-[#6B7D72]">
                          {product.brand} &middot; {product.category}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#F2F7F4] px-2 py-0.5 text-[11px] font-bold text-[#0A5C2B]">
                        {product.score}/100
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-4 py-5 text-center text-[13px] text-[#6B7D72]">
              No products match{" "}
              <span className="font-semibold text-[#14261B]">
                &ldquo;{trimmedQuery}&rdquo;
              </span>
            </div>
          )}

          {showFooterAction && (
            <div className="border-t border-[#F0F5F2] p-1.5">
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
                <span aria-hidden="true" className="ml-2 shrink-0">
                  &rarr;
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
