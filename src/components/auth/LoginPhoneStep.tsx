"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import OnboardingMascot from "@/components/onboarding/OnboardingMascot";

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
      className="flex flex-col px-4 pt-2 pb-6 min-[400px]:px-6 sm:px-8 sm:pb-8"
    >
      {/* The left panel shows the mascot on larger screens. */}
      <div className="-mx-4 mb-6 flex justify-center bg-[#E9F8EE] py-3 min-[400px]:-mx-6 sm:mx-0 sm:rounded-[20px] lg:hidden [@media(max-height:620px)]:hidden">
        <OnboardingMascot
          variant="default"
          sizes="168px"
          eager
          className="h-[140px] w-[140px] min-[400px]:h-[168px] min-[400px]:w-[168px]"
        />
      </div>

      <h2 className="text-balance text-[26px] leading-[1.15] font-extrabold tracking-tight text-[#111827] sm:text-[32px]">
        Let&apos;s get started
      </h2>
      <p className="mt-2 text-[15px] leading-[1.45] font-medium text-[#4B5563] sm:text-[16px]">
        Enter your mobile number to continue with FactsScan.
      </p>

      <label
        htmlFor="login-mobile-number"
        className="mt-6 text-[14px] font-bold text-[#111827] sm:mt-8"
      >
        Mobile number
      </label>
      <div className="mt-2 flex h-[52px] items-center rounded-[14px] border-[1.5px] border-[#CFDDD4] bg-white px-4 transition focus-within:border-[#00A859] focus-within:shadow-[0_0_0_4px_rgba(0,168,89,0.14)] sm:h-[56px]">
        <span className="text-[16px] font-bold text-[#111827]">+91</span>
        <span className="mx-3 h-5 w-px bg-[#D1D9D4]" aria-hidden="true" />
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
          className="h-full min-w-0 flex-1 bg-transparent text-[16px] font-semibold tracking-wide text-[#111827] placeholder:font-medium placeholder:tracking-normal placeholder:text-[#6B7280] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        aria-busy={isSubmitting}
        className={`mt-4 flex h-[50px] w-full items-center justify-center gap-2 rounded-[14px] text-[16px] font-bold transition sm:h-[54px] ${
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

      <p className="mt-5 text-[13px] leading-[1.5] font-medium text-[#4B5563]">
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

      <div className="mt-6 flex items-center gap-3 rounded-[14px] bg-[#F2FBF5] p-3 sm:px-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[#DCFCE7] bg-white">
          <Image
            src="/images/login/lemon-mascot.png"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 object-contain"
          />
        </span>
        <div className="min-w-0 flex-1 leading-snug">
          <p className="text-[14px] font-bold text-[#111827]">
            Scan products on the go
          </p>
          <p className="text-[12.5px] font-medium text-[#4B5563]">
            Get the FactsScan app on your phone.
          </p>
        </div>
        <Link
          href="/#download"
          className="flex h-11 shrink-0 items-center rounded-[10px] border border-[#CFDDD4] bg-white px-3 text-[13px] font-bold whitespace-nowrap text-[#006B2E] transition hover:border-[#006B2E]/40 hover:bg-[#F0FDF4] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none"
        >
          Get the app
        </Link>
      </div>
    </form>
  );
}
