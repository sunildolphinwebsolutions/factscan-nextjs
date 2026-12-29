"use client";

import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

export const CUSTOM_ALLERGY_MIN_LENGTH = 2;
export const CUSTOM_ALLERGY_MAX_LENGTH = 50;
export const CUSTOM_ALLERGY_MAX_COUNT = 20;

interface CustomAllergyPopupProps {
  /** Names already added (edited here, saved only on Submit). */
  initialNames: string[];
  /**
   * Called on Submit with the full list. The parent may move a name that
   * matches an existing allergen to the normal selection instead.
   */
  onSubmit: (names: string[]) => void;
  onDismiss: () => void;
}

function normalizeName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

/**
 * "Write Other Allergies": the user types allergies that are not in the list.
 * Enter or comma adds the typed name as a chip; Submit also adds whatever is
 * still in the input. Nothing is saved until the onboarding Finish.
 */
export default function CustomAllergyPopup({
  initialNames,
  onSubmit,
  onDismiss,
}: CustomAllergyPopupProps) {
  const [names, setNames] = useState<string[]>(initialNames);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, []);

  /** Adds the typed name; returns the new list, or `null` if it was invalid. */
  const addName = (raw: string, current: string[]): string[] | null => {
    const name = normalizeName(raw);
    if (!name) return current;
    if (name.length < CUSTOM_ALLERGY_MIN_LENGTH) {
      setError(`Please enter at least ${CUSTOM_ALLERGY_MIN_LENGTH} characters.`);
      return null;
    }
    if (current.some((item) => item.toLowerCase() === name.toLowerCase())) {
      setError(`"${name}" is already added.`);
      return null;
    }
    if (current.length >= CUSTOM_ALLERGY_MAX_COUNT) {
      setError(`You can add up to ${CUSTOM_ALLERGY_MAX_COUNT} allergies.`);
      return null;
    }
    setError(null);
    return [...current, name];
  };

  const commitInput = (): string[] | null => {
    const next = addName(input, names);
    if (next) {
      setNames(next);
      setInput("");
    }
    return next;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commitInput();
    } else if (e.key === "Backspace" && !input && names.length > 0) {
      setNames(names.slice(0, -1));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = commitInput();
    if (next) onSubmit(next);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onDismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onDismiss]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/35 p-3 backdrop-blur-[3px] min-[400px]:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-allergy-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onDismiss();
      }}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full max-w-[380px] rounded-[18px] bg-white px-4 pt-4 pb-5 shadow-[0_24px_60px_rgba(0,0,0,0.22)] min-[400px]:px-5 sm:max-w-[420px]"
      >
        <div className="flex items-center justify-between gap-3">
          <h3
            id="custom-allergy-title"
            className="text-[16px] font-extrabold text-[#111827] sm:text-[17px]"
          >
            Write Other Allergies
          </h3>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#DC2626] text-white transition hover:bg-[#B91C1C]"
          >
            <X size={15} strokeWidth={2.8} aria-hidden="true" />
          </button>
        </div>

        {names.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Added allergies">
            {names.map((name) => (
              <li
                key={name}
                className="inline-flex max-w-full items-center gap-1.5 rounded-[8px] border border-[#CFDDD4] bg-white py-1 pr-1.5 pl-2.5 text-[13px] font-semibold text-[#111827]"
              >
                <span className="truncate">{name}</span>
                <button
                  type="button"
                  onClick={() => setNames(names.filter((item) => item !== name))}
                  aria-label={`Remove ${name}`}
                  className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]"
                >
                  <X size={13} strokeWidth={2.4} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <label htmlFor="custom-allergy-input" className="sr-only">
          Allergy name
        </label>
        <input
          ref={inputRef}
          id="custom-allergy-input"
          type="text"
          value={input}
          maxLength={CUSTOM_ALLERGY_MAX_LENGTH}
          placeholder="Write your allergies..."
          onChange={(e) => {
            setInput(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={handleKeyDown}
          aria-invalid={Boolean(error)}
          aria-describedby="custom-allergy-hint"
          className="mt-3 h-[48px] w-full rounded-[12px] border-[1.5px] border-[#CFDDD4] bg-white px-3.5 text-[16px] font-medium text-[#111827] placeholder:text-[14.5px] placeholder:text-[#9CA3AF] focus:border-fs-app-green focus:shadow-[0_0_0_3px_rgba(0,168,89,0.14)] focus:outline-none"
        />
        <p
          id="custom-allergy-hint"
          role={error ? "alert" : undefined}
          className={`mt-1.5 min-h-[18px] text-[12px] font-medium ${error ? "text-[#B91C1C]" : "text-[#6B7280]"}`}
        >
          {error ?? "Press Enter to add more than one."}
        </p>

        <button
          type="submit"
          className="mt-2 flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-fs-app-green text-[15px] font-bold text-white transition hover:bg-fs-app-green-hover"
        >
          Submit
        </button>
      </form>
    </div>
  );
}
