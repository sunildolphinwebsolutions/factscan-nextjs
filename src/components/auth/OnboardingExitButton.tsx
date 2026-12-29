"use client";

import { Loader2, LogOut } from "lucide-react";

interface OnboardingExitButtonProps {
  onClick: () => void;
  isBusy: boolean;
}

/** Onboarding is mandatory, so logging out is the only way to leave it. */
export default function OnboardingExitButton({
  onClick,
  isBusy,
}: OnboardingExitButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isBusy}
      className="flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full px-3 text-[14px] font-bold text-[#374151] transition hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
    >
      {isBusy ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : (
        <LogOut size={16} strokeWidth={2.2} aria-hidden="true" />
      )}
      Log out
    </button>
  );
}
