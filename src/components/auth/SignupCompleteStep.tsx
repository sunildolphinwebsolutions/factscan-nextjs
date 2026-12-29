"use client";

import React from "react";
import type { SavePersonalisationResponse } from "@/types/onboarding";
import RemoteIcon from "./RemoteIcon";

interface SignupCompleteStepProps {
  /** The personalisation save response; everything shown comes from it. */
  result: SavePersonalisationResponse;
  onStart: () => void;
  onClose: () => void;
}

/** "Your health profile is all set!", built only from the save response. */
export default function SignupCompleteStep({
  result,
  onStart,
  onClose,
}: SignupCompleteStepProps) {
  const disclaimer = result.health_profile_disclaimer;
  const nutrition = result.nutrition_summary ?? [];

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {/* Onboarding is finished here, so closing is allowed again. */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-1 right-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#4B5563] transition hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-fs-app-green/35 focus-visible:outline-none"
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-5 pt-4 pb-3">
        {/* Heading & Subtitle */}
        <div className="text-center">
          <h2 className="pr-7 pl-7 text-balance text-[20px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[24px] sm:text-[26px]">
            {result.title}
          </h2>
          {result.description && (
            <p className="mx-auto mt-2 max-w-[38ch] text-[12.5px] leading-[1.45] font-medium text-[#374151] min-[400px]:text-[13.5px] sm:text-[14.5px]">
              {result.description}
            </p>
          )}
        </div>

        {/* Daily nutrition cards */}
        {nutrition.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-2.5 min-[420px]:grid-cols-3 sm:grid-cols-4 sm:gap-3">
            {nutrition.map((item) => (
              <div
                key={item.label}
                style={{ backgroundColor: item.bg_color || undefined }}
                className="flex flex-col items-center justify-center rounded-[13px] border border-[#E5EBE7] bg-white px-2.5 py-2.5 text-center shadow-[0_2px_8px_rgba(0,0,0,0.04)] min-[400px]:rounded-[14px] min-[400px]:py-3"
              >
                <RemoteIcon src={item.image} className="mb-1.5 h-6 w-6 object-contain sm:h-7 sm:w-7" />
                <span className="text-[11px] font-semibold text-[#374151] min-[400px]:text-[11.5px] sm:text-[12px]">
                  {item.label}
                </span>
                <span className="mt-0.5 text-[14.5px] leading-snug font-extrabold tracking-tight text-[#111827] tabular-nums min-[400px]:text-[15.5px] sm:text-[16.5px]">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* How we'll use your profile */}
        {disclaimer && disclaimer.items?.length > 0 && (
          <div className="mt-4 rounded-[15px] bg-fs-app-mint px-4 py-3.5 min-[400px]:rounded-[16px] min-[400px]:px-5 min-[400px]:py-4 sm:mt-5">
            {disclaimer.title && (
              <h3 className="text-[13.5px] font-extrabold text-[#111827] min-[400px]:text-[14.5px]">
                {disclaimer.title}
              </h3>
            )}
            <ul className="mt-2.5 space-y-2">
              {disclaimer.items.map((item) => (
                <li
                  key={item.text}
                  className="flex items-start gap-2.5 text-[12px] leading-[1.4] font-medium text-[#1F2937] min-[400px]:text-[13px] sm:text-[13.5px]"
                >
                  <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center">
                    <RemoteIcon
                      src={item.icon}
                      className="h-[18px] w-[18px] object-contain"
                    />
                  </span>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Primary CTA Button */}
      <div className="shrink-0 px-5 pt-3 pb-4 sm:pb-0 [@media(max-height:720px)]:pb-2">
        <button
          type="button"
          onClick={onStart}
          className="flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[12px] bg-fs-app-green px-4 py-2.5 text-center text-[15px] leading-tight font-semibold text-white transition hover:bg-fs-app-green-hover focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none active:scale-[0.99] sm:min-h-[54px] sm:text-[17px]"
        >
          Start Smarter Choices with FactsScan
        </button>
      </div>
    </div>
  );
}
