"use client";

import { Loader2, LogOut } from "lucide-react";

interface OnboardingExitButtonProps {
  onClick?: () => void;
  isBusy?: boolean;
  className?: string;
}

/**
 * Top-right action on the onboarding steps. Onboarding is mandatory, so the
 * steps have no close (✕) button: logging out is the only way to leave.
 * Renders an empty spacer when there is no handler, to keep the header
 * layout centred.
 */
export default function OnboardingExitButton({
  onClick,
  isBusy = false,
  className = "",
}: OnboardingExitButtonProps) {
  if (!onClick) {
    return <span className={`h-8 w-8 shrink-0 ${className}`} aria-hidden="true" />;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isBusy}
      aria-label="Log out"
      title="Log out"
      className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4B5563] transition hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60 ${className}`}
    >
      {isBusy ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : (
        <LogOut size={16} strokeWidth={2.2} aria-hidden="true" />
      )}
    </button>
  );
}
