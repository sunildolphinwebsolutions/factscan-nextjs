"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { formatMobileForDisplay } from "@/lib/auth/validation";
import { OTP_LENGTH } from "@/types/auth";

const EMPTY_OTP = Array.from({ length: OTP_LENGTH }, () => "");
const RESEND_SECONDS = 29;

interface LoginOtpStepProps {
  mobile: string;
  /** Resolves to `false` when the code was not accepted. */
  onVerify: (digits: string[]) => Promise<boolean>;
  isVerifying: boolean;
}

export default function LoginOtpStep({
  mobile,
  onVerify,
  isVerifying,
}: LoginOtpStepProps) {
  const [otp, setOtp] = useState<string[]>(EMPTY_OTP);
  const [resendSeconds, setResendSeconds] = useState(RESEND_SECONDS);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const canVerify = otp.every((digit) => digit.length === 1) && !isVerifying;

  useEffect(() => {
    inputRefs.current[0]?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendSeconds]);

  const handleChange = (index: number, value: string) => {
    if (isVerifying) return;
    const digits = value.replace(/\D/g, "");
    // Phone autofill puts the whole code into the first box.
    if (digits.length === OTP_LENGTH) {
      setOtp([...digits]);
      inputRefs.current[OTP_LENGTH - 1]?.focus();
      return;
    }
    const digit = digits.slice(-1);
    setOtp((prev) => prev.map((d, i) => (i === index ? digit : d)));
    if (digit) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index]) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (isVerifying) return;
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;
    setOtp(EMPTY_OTP.map((_, i) => pasted[i] ?? ""));
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canVerify) return;
    if (await onVerify(otp)) return;
    setOtp(EMPTY_OTP);
    inputRefs.current[0]?.focus();
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      noValidate
      className="flex flex-col px-4 py-2 min-[360px]:px-5 sm:px-8"
    >
      <h2 className="text-balance text-[28px] leading-[1.1] font-black tracking-[-0.02em] text-[#0B2315] min-[360px]:text-[30px] sm:text-[40px]">
        Verify your number
      </h2>
      <p className="mt-2.5 text-[15px] leading-[1.45] font-medium text-[#44594D] min-[360px]:text-[16px] sm:text-[17px]">
        Enter the {OTP_LENGTH}-digit code we sent to{" "}
        <strong className="font-bold whitespace-nowrap text-[#111827]">
          {formatMobileForDisplay(mobile)}
        </strong>
      </p>

      <div className="mt-6 grid grid-cols-4 gap-2.5 min-[360px]:gap-3 sm:mt-8 sm:gap-4">
        {otp.map((digit, idx) => (
          <input
            key={idx}
            ref={(el) => {
              inputRefs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={idx === 0 ? "one-time-code" : "off"}
            maxLength={idx === 0 ? OTP_LENGTH : 1}
            aria-label={`Digit ${idx + 1}`}
            value={digit}
            // Only so CSS can tell empty boxes from filled ones.
            placeholder=" "
            // Not `disabled`: the first box is focused again after a wrong code.
            readOnly={isVerifying}
            onChange={(e) => handleChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={handlePaste}
            className="h-[60px] w-full min-w-0 rounded-[18px] border-2 border-[#B9D3C3] bg-[#E9F5ED] text-center text-[26px] font-extrabold text-[#0B2315] transition placeholder-shown:bg-white read-only:opacity-60 focus:border-[#006B2E] focus:shadow-[0_0_0_4px_rgba(0,168,89,0.14)] focus:outline-none min-[360px]:h-[68px] sm:h-[78px] sm:text-[30px]"
          />
        ))}
      </div>

      <button
        type="submit"
        disabled={!canVerify}
        aria-busy={isVerifying}
        className={`mt-5 flex h-[54px] w-full items-center justify-center gap-2 rounded-[16px] text-[17px] font-bold transition focus-visible:ring-3 focus-visible:ring-[#006B2E]/35 focus-visible:ring-offset-2 focus-visible:outline-none sm:h-[58px] ${
          canVerify
            ? "cursor-pointer bg-[#006B2E] text-white shadow-[0_4px_12px_rgba(0,107,46,0.18)] hover:bg-[#005825]"
            : isVerifying
              ? "cursor-wait bg-[#006B2E]/80 text-white"
              : "cursor-not-allowed bg-[#E5EBE7] text-[#5F7368]"
        }`}
      >
        {isVerifying ? (
          <>
            <Loader2 size={18} className="animate-spin" aria-hidden="true" />
            <span>Verifying…</span>
          </>
        ) : (
          "Verify and continue"
        )}
      </button>

      <div className="mt-5 flex min-h-6 flex-wrap items-center gap-x-2 text-[15px] font-medium text-[#44594D]">
        <span>Didn&apos;t get the code?</span>
        {resendSeconds > 0 ? (
          <span>
            Resend in{" "}
            <strong className="font-bold text-[#006B2E] tabular-nums">
              0:{String(resendSeconds).padStart(2, "0")}
            </strong>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setResendSeconds(RESEND_SECONDS)}
            className="cursor-pointer font-bold text-[#006B2E] hover:underline"
          >
            Resend code
          </button>
        )}
      </div>
    </form>
  );
}
