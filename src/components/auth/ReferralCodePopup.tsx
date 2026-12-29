"use client";

import React, { useEffect, useRef, useState } from "react";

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
      onClick={(e) => {
        if (e.target === e.currentTarget) onSkip();
      }}
    >
      <form
        onSubmit={handleFormSubmit}
        noValidate
        style={{ fontFamily: "var(--font-red-hat-display), system-ui, sans-serif" }}
        className="relative max-h-[92dvh] w-full max-w-[356px] overflow-y-auto overscroll-contain rounded-[20px] bg-[#FEF8D1] px-5 pt-7 pb-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.22)] min-[400px]:max-w-[404px] min-[400px]:rounded-[22px] min-[400px]:px-6 sm:max-w-[440px] sm:rounded-[24px] sm:px-7 sm:pt-8 sm:pb-7 [@media(max-height:500px)]:pt-5 [@media(max-height:500px)]:pb-4"
      >
        {/* Close / Skip Button */}
        <button
          type="button"
          onClick={onSkip}
          aria-label="Skip referral code"
          className="absolute top-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6B7280] transition hover:bg-black/5 hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-fs-app-green/35 focus-visible:outline-none sm:top-4 sm:right-4"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        {/* Title */}
        <h3
          id="referral-popup-title"
          className="pr-7 pl-7 text-[20px] leading-tight font-extrabold tracking-tight text-[#111827] min-[400px]:text-[22px] sm:text-[24px]"
        >
          Got a code?
        </h3>

        {/* Referral Code Input */}
        <div className="mt-4 sm:mt-5">
          <label htmlFor="signup-referral-code" className="sr-only">
            Referral Code
          </label>
          <input
            ref={inputRef}
            id="signup-referral-code"
            type="text"
            autoComplete="off"
            placeholder="Enter Referral Code"
            maxLength={20}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="h-[46px] w-full rounded-[12px] border-[1.5px] border-[#111827]/75 bg-white px-4 text-[16px] font-semibold tracking-wide text-[#111827] placeholder:text-[14.5px] placeholder:font-medium placeholder:tracking-normal placeholder:text-[#8E959C] transition focus:border-fs-app-green focus:shadow-[0_0_0_3px_rgba(0,168,89,0.16)] focus:outline-none min-[400px]:h-[48px] sm:h-[50px] sm:text-[15.5px]"
          />
        </div>

        {/* Helper Subtitle */}
        <p className="mt-2.5 text-[11.5px] leading-snug font-semibold text-[#1F2937] min-[400px]:text-[12.5px] sm:mt-3 sm:text-[13px]">
          Use a valid referral code and enjoy extra bonus points.
        </p>

        {/* Done Button */}
        <button
          type="submit"
          disabled={!isCodeValid}
          className={`mt-4 flex h-[46px] w-full items-center justify-center rounded-[12px] text-[14.5px] font-bold transition min-[400px]:h-[48px] sm:mt-5 sm:h-[50px] sm:rounded-[13px] sm:text-[15.5px] ${
            isCodeValid
              ? "cursor-pointer bg-fs-app-green text-white shadow-[0_4px_12px_rgba(0,107,46,0.18)] hover:bg-fs-app-green-hover"
              : "cursor-not-allowed bg-[#E5EBE7] text-[#7D9186]"
          }`}
        >
          Done
        </button>

        {/* Footnote */}
        <p className="mx-auto mt-3 max-w-[40ch] text-[11px] leading-[1.4] font-semibold text-[#1F2937] min-[400px]:text-[11.5px] sm:mt-3.5 sm:text-[12px]">
          Don&apos;t have a code? Add one from your profile within 15 days to
          earn a 15-point bonus!
        </p>
      </form>
    </div>
  );
}
