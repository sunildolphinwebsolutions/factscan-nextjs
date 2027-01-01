"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import OnboardingMascot from "@/components/onboarding/OnboardingMascot";
import GradeStrip from "./GradeStrip";

const MOBILE_LENGTH = 10;

interface LoginPhoneStepProps {
  /** Digits only, without the country code. */
  mobile: string;
  onChangeMobile: (digits: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

/** `98765 43210` */
function formatIndianPhone(digits: string): string {
  return digits.length <= 5
    ? digits
    : `${digits.slice(0, 5)} ${digits.slice(5)}`;
}

/** First login step. The API decides whether the number logs in or signs up. */
export default function LoginPhoneStep({
  mobile,
  onChangeMobile,
  onSubmit,
  isSubmitting,
}: LoginPhoneStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const canSubmit = mobile.length === MOBILE_LENGTH && !isSubmitting;

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canSubmit) onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col px-4 py-2 min-[360px]:px-5 sm:px-8"
    >
      {/* The left panel shows the mascot on larger screens. */}
      <div
        aria-hidden="true"
        className="mb-6 flex h-[168px] shrink-0 flex-col overflow-hidden rounded-[24px] bg-[#0A4A25] text-white sm:mb-8 sm:h-[220px] lg:hidden [@media(max-height:740px)]:mb-5 [@media(max-height:740px)]:h-[116px] [@media(max-height:620px)]:hidden"
      >
        <div className="relative z-10 min-h-0 flex-1 [container-type:size]">
          <p className="max-w-[56%] pt-4 pl-5 text-[22px] leading-[1.08] font-black tracking-[-0.02em] min-[360px]:text-[24px] sm:pt-6 sm:pl-7 sm:text-[34px] [@media(max-height:740px)]:text-[20px]">
            See beyond the label
          </p>
          <OnboardingMascot
            variant="default"
            sizes="200px"
            eager
            className="absolute right-2 bottom-0 h-[106cqh] w-[106cqh] max-w-none translate-y-[7%] sm:right-6"
          />
        </div>
        <GradeStrip className="h-7 text-[14px] sm:h-10 sm:text-[18px] [@media(max-height:740px)]:h-5 [@media(max-height:740px)]:text-[11px]" />
      </div>

      <h2 className="text-balance text-[28px] leading-[1.1] font-black tracking-[-0.02em] text-[#0B2315] min-[360px]:text-[30px] sm:text-[40px]">
        Let&apos;s get started
      </h2>
      <p className="mt-2.5 text-[15px] leading-[1.45] font-medium text-[#44594D] min-[360px]:text-[16px] sm:text-[17px]">
        Enter your mobile number to continue with FactsScan.
      </p>

      <label
        htmlFor="login-mobile-number"
        className="mt-6 text-[15px] font-bold text-[#0B2315] sm:mt-8"
      >
        Mobile number
      </label>
      <div className="mt-2 flex h-[56px] shrink-0 items-center overflow-hidden rounded-[16px] border-2 border-[#B9D3C3] bg-white transition focus-within:border-[#006B2E] focus-within:shadow-[0_0_0_4px_rgba(0,168,89,0.14)] sm:h-[62px]">
        <span className="flex h-full items-center bg-[#E9F5ED] px-3.5 text-[17px] font-extrabold text-[#0B2315] sm:px-4 sm:text-[18px]">
          +91
        </span>
        <input
          ref={inputRef}
          id="login-mobile-number"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="Enter mobile number"
          value={formatIndianPhone(mobile)}
          onChange={(e) =>
            onChangeMobile(
              e.target.value.replace(/\D/g, "").slice(0, MOBILE_LENGTH)
            )
          }
          readOnly={isSubmitting}
          className="h-full min-w-0 flex-1 bg-transparent px-3.5 text-[18px] font-bold tracking-[0.04em] text-[#0B2315] placeholder:text-[16px] placeholder:font-medium placeholder:tracking-normal placeholder:text-[#5F7368] focus:outline-none sm:px-4 sm:text-[20px]"
        />
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        aria-busy={isSubmitting}
        className={`mt-4 flex h-[54px] w-full items-center justify-center gap-2 rounded-[16px] text-[17px] font-bold transition focus-visible:ring-3 focus-visible:ring-[#006B2E]/35 focus-visible:ring-offset-2 focus-visible:outline-none sm:h-[58px] ${
          canSubmit
            ? "cursor-pointer bg-[#006B2E] text-white shadow-[0_4px_12px_rgba(0,107,46,0.18)] hover:bg-[#005825]"
            : isSubmitting
              ? "cursor-wait bg-[#006B2E]/80 text-white"
              : "cursor-not-allowed bg-[#E5EBE7] text-[#5F7368]"
        }`}
      >
        {isSubmitting ? (
          <>
            <Loader2 size={18} className="animate-spin" aria-hidden="true" />
            <span>Please wait…</span>
          </>
        ) : (
          "Send OTP"
        )}
      </button>

      <p className="mt-4 text-[13px] leading-[1.5] font-medium text-[#44594D] sm:text-[14px]">
        By continuing, you agree to our{" "}
        <Link href="/terms" className="font-bold text-[#111827] hover:underline">
          Terms of use
        </Link>{" "}
        and{" "}
        <Link
          href="/privacy"
          className="font-bold text-[#111827] hover:underline"
        >
          Privacy Policy
        </Link>
        .
      </p>

      <div className="mt-6 flex items-center gap-3 border-t border-[#DCE7E0] pt-4 sm:mt-8 sm:pt-5">
        <div className="min-w-0 flex-1 leading-snug">
          <p className="text-[14px] font-bold text-[#0B2315] sm:text-[15px]">
            Scan products on the go
          </p>
          <p className="mt-0.5 text-[13px] font-medium text-[#44594D]">
            Get the FactsScan app on your phone.
          </p>
        </div>
        <Link
          href="/#download"
          className="flex h-11 shrink-0 items-center rounded-[12px] border-[1.5px] border-[#B9D3C3] bg-white px-3.5 text-[14px] font-bold whitespace-nowrap text-[#006B2E] transition hover:border-[#006B2E]/50 hover:bg-[#F0FDF4] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none"
        >
          Get the app
        </Link>
      </div>
    </form>
  );
}
