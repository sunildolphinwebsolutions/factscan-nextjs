"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, MapPin, Search } from "lucide-react";
import { INDIAN_STATES } from "@/lib/onboarding/states";
import type { OnboardingStepText } from "@/types/onboarding";
import OnboardingStepShell from "./OnboardingStepShell";

interface SignupStateStepProps {
  info: OnboardingStepText;
  /** Selected state label, or `null`. */
  state: string | null;
  onChangeState: (label: string) => void;
  onBack: () => void;
  /** Saves the health profile with this state. */
  onContinue: () => void;
  isSubmitting: boolean;
  /** The last save failed: the main button reads "Retry". */
  hasSaveError: boolean;
  currentStep?: number;
  totalSteps?: number;
}

/**
 * Shown only when the user does not share their location: the state is then
 * required. A searchable dropdown over the fixed list of states.
 */
export default function SignupStateStep({
  info,
  state,
  onChangeState,
  onBack,
  onContinue,
  isSubmitting,
  hasSaveError,
  currentStep = 8,
  totalSteps = 8,
}: SignupStateStepProps) {
  const listboxId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return INDIAN_STATES;
    return INDIAN_STATES.filter((item) =>
      item.label.toLowerCase().includes(term)
    );
  }, [query]);

  const canContinue = state !== null && !isSubmitting;

  const openList = () => {
    if (isSubmitting) return;
    setQuery("");
    const selectedIndex = INDIAN_STATES.findIndex((item) => item.label === state);
    setActiveIndex(Math.max(0, selectedIndex));
    setIsOpen(true);
  };

  const choose = (label: string) => {
    onChangeState(label);
    setIsOpen(false);
  };

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => searchRef.current?.focus(), 30);
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen]);

  // Keep the highlighted option visible while using the arrow keys.
  useEffect(() => {
    if (!isOpen) return;
    const option = listRef.current?.children[activeIndex] as
      | HTMLElement
      | undefined;
    option?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const option = filtered[activeIndex];
      if (option) choose(option.label);
    } else if (e.key === "Escape") {
      // Close only the dropdown, not the page.
      e.preventDefault();
      e.stopPropagation();
      setIsOpen(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canContinue) return;
    onContinue();
  };

  return (
    <OnboardingStepShell
      title={info.title}
      description={info.description}
      progress={{ currentStep, totalSteps }}
      onBack={onBack}
      backLabel="Back to allergies"
      onSubmit={handleSubmit}
      submitLabel={hasSaveError ? "Retry" : "Continue"}
      canSubmit={canContinue}
      isSubmitting={isSubmitting}
    >
      <div className="flex shrink-0 justify-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-fs-app-mint text-fs-app-green min-[400px]:h-14 min-[400px]:w-14">
          <MapPin size={24} strokeWidth={2.2} aria-hidden="true" />
        </span>
      </div>

      {/* Searchable dropdown */}
      <div ref={wrapperRef} className="relative mt-5 sm:mt-6">
        <label
          id={`${listboxId}-label`}
          className="block text-[13px] font-bold text-[#111827] sm:text-[14px]"
        >
          State <span className="text-[#B91C1C]">*</span>
        </label>
        <button
          type="button"
          onClick={() => (isOpen ? setIsOpen(false) : openList())}
          disabled={isSubmitting}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-labelledby={`${listboxId}-label`}
          className={`mt-2 flex h-[50px] w-full cursor-pointer items-center justify-between gap-2 rounded-[13px] border-[1.5px] bg-white px-4 text-left text-[15px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-70 sm:h-[54px] ${
            isOpen
              ? "border-fs-app-green shadow-[0_0_0_3px_rgba(0,168,89,0.14)]"
              : "border-[#CFDDD4] hover:border-[#9FC5AE]"
          }`}
        >
          <span className={state ? "text-[#111827]" : "font-medium text-[#9CA3AF]"}>
            {state ?? "Select your state"}
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`shrink-0 text-[#4B5563] transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </button>

        {isOpen && (
          <div className="absolute right-0 left-0 z-20 mt-1.5 overflow-hidden rounded-[13px] border border-[#E5EBE7] bg-white shadow-[0_16px_40px_rgba(0,0,0,0.14)]">
            <div className="flex items-center gap-2 border-b border-[#F0F4F1] px-3">
              <Search size={16} className="shrink-0 text-[#6B7280]" aria-hidden="true" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search state"
                aria-label="Search state"
                aria-controls={listboxId}
                aria-activedescendant={
                  filtered[activeIndex]
                    ? `${listboxId}-${filtered[activeIndex].id}`
                    : undefined
                }
                className="h-11 min-w-0 flex-1 bg-transparent text-[16px] font-medium text-[#111827] placeholder:text-[14px] placeholder:text-[#9CA3AF] focus:outline-none"
              />
            </div>
            <ul
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-labelledby={`${listboxId}-label`}
              className="max-h-[220px] overflow-y-auto overscroll-contain py-1"
            >
              {filtered.length === 0 ? (
                <li className="px-4 py-3 text-[13.5px] font-medium text-[#6B7280]">
                  No state found
                </li>
              ) : (
                filtered.map((item, idx) => {
                  const isSelected = item.label === state;
                  return (
                    <li
                      key={item.id}
                      id={`${listboxId}-${item.id}`}
                      role="option"
                      aria-selected={isSelected}
                      onPointerEnter={() => setActiveIndex(idx)}
                      onClick={() => choose(item.label)}
                      className={`flex cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-[14px] font-semibold ${
                        idx === activeIndex ? "bg-fs-app-mint" : ""
                      } ${isSelected ? "text-fs-app-green" : "text-[#111827]"}`}
                    >
                      <span>{item.label}</span>
                      {isSelected && <Check size={16} strokeWidth={2.6} aria-hidden="true" />}
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>
    </OnboardingStepShell>
  );
}
