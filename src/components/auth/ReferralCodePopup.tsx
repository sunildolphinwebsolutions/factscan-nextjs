"use client";

import React, { useEffect, useRef, useState } from "react";
import OnboardingMascot from "@/components/onboarding/OnboardingMascot";

interface ReferralCodePopupProps {
  onSubmit: (code: string) => void;
  onSkip: () => void;
}

export default function ReferralCodePopup({
  onSubmit,
  onSkip,
}: ReferralCodePopupProps) {
  const [code, setCode] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const trimmedCode = code.trim().toUpperCase();
  const isCodeValid = trimmedCode.length >= 3;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCodeValid) return;
    onSubmit(trimmedCode);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/35 p-3 backdrop-blur-[3px] min-[400px]:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="referral-popup-title"
      aria-describedby="referral-popup-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget) onSkip();
      }}
    >
      <form
        onSubmit={handleFormSubmit}
        noValidate
        style={{ fontFamily: "var(--font-red-hat-display), system-ui, sans-serif" }}
        className="max-h-[92dvh] w-full max-w-[358px] overflow-y-auto overscroll-contain rounded-[24px] bg-white text-center shadow-[0_24px_60px_rgba(0,0,0,0.22)] sm:max-w-[420px]"
      >
        {/* The mascot looks out from behind the card; hidden on low screens. */}
        <div className="flex h-[132px] justify-center overflow-hidden bg-[#FEF3B4] sm:h-[148px] [@media(max-height:560px)]:hidden">
          <OnboardingMascot
            variant="panel"
            sizes="220px"
            eager
            className="mt-1.5 h-[196px] w-[196px] shrink-0 sm:h-[220px] sm:w-[220px]"
          />
        </div>

        <div className="px-5 pt-5 pb-3 sm:px-7 sm:pt-6 sm:pb-4">
          <h3
            id="referral-popup-title"
            className="text-[24px] leading-[1.2] font-extrabold tracking-tight text-[#111827] sm:text-[26px]"
          >
            Got a code?
          </h3>
          <p
            id="referral-popup-desc"
            className="mt-1.5 text-balance text-[14px] leading-[1.45] font-medium text-[#4B5563] sm:text-[15px]"
          >
            Use a valid referral code and enjoy extra bonus points.
          </p>

          <label
            htmlFor="signup-referral-code"
            className="mt-[18px] block text-left text-[14px] font-bold text-[#111827]"
          >
            Referral code
          </label>
          <input
            ref={inputRef}
            id="signup-referral-code"
            type="text"
            autoComplete="off"
            placeholder="Enter referral code"
            maxLength={20}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="mt-1.5 h-[52px] w-full rounded-[12px] border-[1.5px] border-[#B9C9BF] bg-white px-4 text-[16px] font-semibold tracking-wide text-[#111827] transition placeholder:font-medium placeholder:tracking-normal placeholder:text-[#6B7280] focus:border-fs-app-green focus:shadow-[0_0_0_3px_rgba(0,168,89,0.16)] focus:outline-none"
          />

          <button
            type="submit"
            disabled={!isCodeValid}
            className={`mt-3 flex h-[52px] w-full items-center justify-center rounded-[12px] text-[17px] font-bold transition focus-visible:ring-3 focus-visible:ring-fs-app-green/35 focus-visible:outline-none ${
              isCodeValid
                ? "cursor-pointer bg-fs-app-green text-white hover:bg-fs-app-green-hover"
                : "cursor-not-allowed bg-[#E5EBE7] text-[#5F7368]"
            }`}
          >
            Done
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="mt-1 flex h-11 w-full cursor-pointer items-center justify-center rounded-[12px] text-[15px] font-bold text-[#4B5563] transition hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-3 focus-visible:ring-fs-app-green/35 focus-visible:outline-none"
          >
            Skip for now
          </button>
        </div>

        <p className="border-t border-[#E9EEEB] bg-[#F8FAF8] px-5 pt-3.5 pb-4 text-balance text-[13px] leading-[1.45] font-medium text-[#4B5563] sm:px-7">
          Don&apos;t have a code? Add one from your profile within 15 days to
          earn a 15-point bonus!
        </p>
      </form>
    </div>
  );
}
