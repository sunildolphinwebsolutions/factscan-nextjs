"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Loader2, MapPin, Search } from "lucide-react";
import { INDIAN_STATES } from "@/lib/onboarding/states";
import type { OnboardingStepText } from "@/types/onboarding";
import OnboardingExitButton from "./OnboardingExitButton";
import OnboardingProgressBar from "./OnboardingProgressBar";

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
  /** Logs out (onboarding is mandatory, so there is no close button). */
  onExit?: () => void;
  isExiting?: boolean;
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
  onExit,
  isExiting = false,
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
      // Close only the dropdown, not the modal.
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
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isSubmitting}
      className="relative flex flex-col px-4 pt-4 pb-6 min-[400px]:px-6 min-[400px]:pt-5 min-[400px]:pb-7 sm:px-8 sm:pt-6 sm:pb-8"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="h-8 w-8 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <OnboardingProgressBar currentStep={currentStep} totalSteps={totalSteps} />
        </div>
        <OnboardingExitButton onClick={onExit} isBusy={isExiting} />
      </div>

      <div className="mt-4 flex justify-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F2FBF5] text-[#006B2E] min-[400px]:h-14 min-[400px]:w-14">
          <MapPin size={24} strokeWidth={2.2} aria-hidden="true" />
        </span>
      </div>

      <div className="mt-3 text-center">
        <h2 className="text-balance text-[20px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[23px] sm:text-[26px]">
          {info.title}
        </h2>
        <p className="mt-1.5 text-[12.5px] leading-[1.4] font-medium text-[#374151] min-[400px]:text-[13.5px] sm:text-[14.5px]">
          {info.description}
        </p>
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
              ? "border-[#006B2E] shadow-[0_0_0_3px_rgba(0,168,89,0.14)]"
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
                        idx === activeIndex ? "bg-[#F2FBF5]" : ""
                      } ${isSelected ? "text-[#006B2E]" : "text-[#111827]"}`}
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

      {/* Back + Continue */}
      <div className="mt-6 flex items-center gap-2.5 min-[400px]:gap-3 sm:mt-7">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          aria-label="Back to allergies"
          className="flex h-[46px] w-[46px] shrink-0 cursor-pointer items-center justify-center rounded-[12px] text-[#111827] transition hover:bg-[#F2F8F4] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 min-[400px]:h-[50px] min-[400px]:w-[52px] sm:h-[52px] sm:w-[60px]"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <button
          type="submit"
          disabled={!canContinue}
          className={`flex h-[46px] flex-1 items-center justify-center gap-2 rounded-[12px] text-[14.5px] font-bold transition min-[400px]:h-[50px] min-[400px]:rounded-[13px] min-[400px]:text-[15.5px] sm:h-[52px] sm:rounded-[14px] sm:text-[16px] ${
            isSubmitting
              ? "cursor-wait bg-[#006B2E]/80 text-white"
              : canContinue
                ? "cursor-pointer bg-[#006B2E] text-white shadow-[0_4px_12px_rgba(0,107,46,0.18)] hover:bg-[#005825]"
                : "cursor-not-allowed bg-[#E5EBE7] text-[#7D9186]"
          }`}
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
              <span>Saving…</span>
            </>
          ) : hasSaveError ? (
            "Retry"
          ) : (
            "Continue"
          )}
        </button>
      </div>
    </form>
  );
}
