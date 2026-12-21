"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

export type AuthModalMode = "login" | "signup";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: AuthModalMode;
  onSuccess?: (phoneDigits: string) => void;
}

function formatIndianPhone(digits: string): string {
  const clean = digits.replace(/\D/g, "").slice(0, 10);
  if (clean.length <= 5) return clean;
  return `${clean.slice(0, 5)} ${clean.slice(5)}`;
}

export default function LoginModal({
  isOpen,
  onClose,
  mode = "login",
  onSuccess,
}: LoginModalProps) {
  const isSignup = mode === "signup";
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [resendSeconds, setResendSeconds] = useState(29);

  const phoneInputRef = useRef<HTMLInputElement>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Handle mount + center-outward scale transition
  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(raf);
    } else {
      setVisible(false);
      const timer = setTimeout(() => {
        setMounted(false);
        setStep("phone");
        setOtp(["", "", "", ""]);
      }, 450);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Focus input when modal opens or step changes
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      if (step === "phone") {
        phoneInputRef.current?.focus();
      } else {
        otpRefs.current[0]?.focus();
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [visible, step]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  // Resend countdown timer
  useEffect(() => {
    if (step !== "otp" || resendSeconds <= 0) return;
    const interval = setInterval(() => {
      setResendSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [step, resendSeconds]);

  if (!mounted) return null;

  const isPhoneValid = phoneDigits.length === 10;
  const isOtpValid = otp.every((d) => d.length === 1);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
    setPhoneDigits(digits);
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPhoneValid) return;
    setResendSeconds(29);
    setOtp(["", "", "", ""]);
    setStep("otp");
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 4);
    if (!pasted) return;
    const next = ["", "", "", ""];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setOtp(next);
    const focusIdx = Math.min(pasted.length, 3);
    otpRefs.current[focusIdx]?.focus();
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOtpValid) return;
    onSuccess?.(phoneDigits);
    onClose();
  };

  const formattedTimer = `0:${String(resendSeconds).padStart(2, "0")}`;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 ease-out ${visible ? "opacity-100" : "opacity-0"
        }`}
      role="dialog"
      aria-modal="true"
      aria-label={isSignup ? "Create your FactsScan account" : "Log in to FactsScan"}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Modal Card - zooms out from deep center of the screen */}
      <div
        style={{ fontFamily: '"Red Hat Display", system-ui, sans-serif' }}
        className={`relative z-10 max-h-[92dvh] w-full max-w-[446px] origin-center overflow-y-auto rounded-[22px] bg-white px-5 pt-5 pb-7 shadow-[0_24px_60px_rgba(0,0,0,0.18)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:rounded-[26px] sm:px-6 sm:pt-7 sm:pb-8 ${visible ? "scale-100 opacity-100" : "scale-[0.15] opacity-0"
          }`}
      >
        {step === "phone" ? (
          <form onSubmit={handleSendOtp} noValidate className="relative z-10">
            {/* Top Bar: Welcome text + Close */}
            <div className="flex items-center justify-between">
              <p className="text-[14px] font-medium text-[#4B5563]">
                {isSignup ? "Join " : "Welcome back to "}
                <span className="font-bold text-[#111827]">FactsScan</span>
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close login modal"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#374151] transition hover:bg-[#F3F4F6] hover:text-[#111827]"
              >
                <svg
                  width="18"
                  height="18"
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
            </div>

            {/* Hero Row: Heading + Tilted Phone Barcode Illustration */}
            <div className="mt-4 flex items-center justify-between gap-3 sm:mt-5">
              <div>
                <h2 className="text-[22px] leading-[1.15] font-extrabold tracking-tight text-[#111827] sm:text-[30px]">
                  {isSignup ? "Create your " : "Log in to "}
                  <span className="text-[#006B2E]">
                    {isSignup ? "account" : "FactsScan"}
                  </span>
                </h2>
                <p className="mt-1.5 text-[14px] leading-snug text-[#4B5563] sm:text-[14px]">
                  {isSignup ? (
                    <>
                      Enter your mobile number to get started
                      <br className="hidden sm:inline" /> with FactsScan for free.
                    </>
                  ) : (
                    <>
                      Enter your mobile number to continue
                      <br className="hidden sm:inline" /> with FactsScan.
                    </>
                  )}
                </p>
              </div>

              {/* Tilted phone with barcode scanner */}
              <div className="relative flex h-[78px] w-[78px] shrink-0 items-center justify-center sm:h-[92px] sm:w-[92px]">
                <div className="absolute inset-1 rounded-full bg-[#DCFCE7]/70 blur-[2px]" />
                <div className="relative flex h-[78px] w-[52px] rotate-[6deg] flex-col items-center justify-center rounded-[11px] border-[2.5px] border-[#15803D] bg-white shadow-sm">
                  <div className="absolute top-1.5 h-[2.5px] w-4 rounded-full bg-[#15803D]/50" />
                  <div className="relative flex items-center justify-center px-1.5 py-2">
                    <div className="flex h-6 items-end gap-[1.5px]">
                      <span className="h-6 w-[2px] bg-[#111827]" />
                      <span className="h-4 w-[1px] bg-[#111827]" />
                      <span className="h-6 w-[2px] bg-[#111827]" />
                      <span className="h-5 w-[1.5px] bg-[#111827]" />
                      <span className="h-6 w-[1px] bg-[#111827]" />
                      <span className="h-6 w-[2px] bg-[#111827]" />
                      <span className="h-4 w-[1px] bg-[#111827]" />
                      <span className="h-6 w-[2px] bg-[#111827]" />
                    </div>
                    <div className="absolute top-1/2 -left-1 -right-1 h-[2px] -translate-y-1/2 rounded-full bg-[#22C55E] shadow-[0_0_6px_#22C55E]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Number Input */}
            <div className="mt-5">
              <label
                htmlFor="login-mobile-number"
                className="block text-[14.4px] font-bold text-[#111827]"
              >
                Mobile Number
              </label>
              <div className="mt-2 flex h-[52px] items-center rounded-[14px] border-[1.5px] border-[#CFDDD4] bg-white px-3 transition focus-within:border-[#00A859] focus-within:shadow-[0_0_0_3px_rgba(0,178,73,0.12)] sm:h-[58px] sm:px-3.5">
                <div className="flex shrink-0 items-center gap-1.5 pr-2.5">
                  <span
                    className="inline-flex h-4 w-5.5 flex-col overflow-hidden rounded-[2px] border border-black/10"
                    aria-hidden="true"
                  >
                    <span className="h-1/3 w-full bg-[#FF9933]" />
                    <span className="flex h-1/3 w-full items-center justify-center bg-white">
                      <span className="h-1 w-1 rounded-full bg-[#000080]" />
                    </span>
                    <span className="h-1/3 w-full bg-[#138808]" />
                  </span>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#6B7280"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                  <span className="text-[14.5px] font-bold text-[#111827]">
                    +91
                  </span>
                </div>

                <div className="h-5 w-px bg-[#E5E7EB]" />

                <input
                  ref={phoneInputRef}
                  id="login-mobile-number"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="Enter Your Mobile Number"
                  value={formatIndianPhone(phoneDigits)}
                  onChange={handlePhoneChange}
                  className="w-full bg-transparent pl-3 text-[16px] font-medium tracking-wide text-black placeholder:text-[#9CA3AF] focus:outline-none"
                />
              </div>
            </div>

            {/* Send OTP Button */}
            <button
              type="submit"
              disabled={!isPhoneValid}
              className={`mt-4 flex h-[48px] w-full items-center justify-center gap-2 rounded-[14px] text-[15px] font-semibold transition sm:h-[54px] sm:text-[16.64px] ${isPhoneValid
                ? "cursor-pointer bg-[#006B2E] text-white hover:bg-[#005825]"
                : "cursor-not-allowed bg-[#E5EBE7] text-[#7D9186]"
                }`}
            >
              <span>Send OTP</span>
              <span aria-hidden="true">&rarr;</span>
            </button>

            {/* "or" Divider */}
            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E5E7EB]" />
              <span className="text-[12.5px] font-medium text-[#6B7280]">
                or
              </span>
              <div className="h-px flex-1 bg-[#E5E7EB]" />
            </div>

            {/* New to FactsScan? App Banner */}
            <div className="flex flex-col items-start justify-between gap-3 rounded-[14px] bg-[#F2FBF5] px-3.5 py-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[#DCFCE7] bg-white">
                  <img
                    src="/images/login/lemon-mascot.png"
                    alt="FactsScan Mascot"
                    className="h-8 w-8 object-contain"
                  />
                </div>
                <div className="leading-tight">
                  <p className="text-[13px] font-bold text-[#111827]">
                    New to FactsScan?
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#4B5563]">
                    Download the app to get started.
                  </p>
                </div>
              </div>

              <Link
                href="/#download"
                onClick={onClose}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-[10px] border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-bold text-[#006B2E] shadow-xs transition hover:border-[#006B2E]/40 hover:bg-[#F0FDF4]"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" x2="12" y1="15" y2="3" />
                </svg>
                <span>Get the App</span>
              </Link>
            </div>

            {/* Terms */}
            <p className="mt-4 text-[13.44px] text-black">
              By continuing, you agree to our{" "}
              <Link
                href="/terms"
                onClick={onClose}
                className="font-bold text-black hover:underline"
              >
                Terms of use
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                onClick={onClose}
                className="font-bold text-black hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </form>
        ) : (
          <form onSubmit={handleVerify} noValidate className="relative z-10">
            {/* Top Bar: Back Button + 3-Step Indicator + Close */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep("phone")}
                aria-label="Back to mobile number"
                className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#ECFDF5] text-[#111827] transition hover:bg-[#D1FAE5]"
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
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>

              {/* 2-step progress indicator */}
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-5 rounded-full bg-[#BBF7D0]" />
                <span className="h-1.5 w-6 rounded-full bg-[#15803D]" />
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close login modal"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#374151] transition hover:bg-[#F3F4F6] hover:text-[#111827]"
              >
                <svg
                  width="18"
                  height="18"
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
            </div>

            {/* Hero Row: Verify your number + Shield Check Image */}
            <div className="mt-5 flex items-center justify-between gap-3 sm:mt-6">
              <div>
                <h2 className="text-[22px] leading-tight font-extrabold tracking-tight text-[#111827] sm:text-[25px]">
                  Verify your number
                </h2>
                <p className="mt-1 text-[13px] text-[#4B5563] sm:mt-1.5 sm:text-[13.5px]">
                  Enter the 4-digit code we sent to
                </p>
                <p className="mt-0.5 text-[14px] font-bold text-[#111827] sm:text-[14.5px]">
                  +91 {formatIndianPhone(phoneDigits)}
                </p>
              </div>

              <div className="flex h-[66px] w-[66px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F2FBF5] sm:h-[82px] sm:w-[82px]">
                <img
                  src="/images/login/shield-check.jpg"
                  alt="Verified security shield"
                  className="h-full w-full object-cover mix-blend-multiply"
                />
              </div>
            </div>

            {/* 4-digit OTP boxes */}
            <div className="mt-5 grid grid-cols-4 gap-2.5 sm:mt-6 sm:gap-3">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  aria-label={`Digit ${idx + 1}`}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onPaste={handleOtpPaste}
                  className="h-[52px] w-full rounded-[12px] border border-[#D1D5DB] bg-white text-center text-[20px] font-bold text-[#111827] transition focus:border-[#15803D] focus:ring-3 focus-within:ring-[#DCFCE7] focus:outline-none sm:h-[58px] sm:text-[22px]"
                />
              ))}
            </div>

            {/* Resend row */}
            <div className="mt-5 flex items-center justify-between text-[13px]">
              <span className="font-medium text-[#4B5563]">
                Didn&apos;t get the code?
              </span>
              {resendSeconds > 0 ? (
                <span className="font-medium text-[#4B5563]">
                  Resend in{" "}
                  <strong className="font-bold text-[#006B2E]">
                    {formattedTimer}
                  </strong>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setResendSeconds(29)}
                  className="font-bold text-[#006B2E] hover:underline"
                >
                  Resend code
                </button>
              )}
            </div>

            {/* Verify and Log in / Create account button */}
            <button
              type="submit"
              disabled={!isOtpValid}
              className={`mt-5 flex h-[48px] w-full items-center justify-center gap-2 rounded-[12px] text-[15px] font-semibold transition ${isOtpValid
                ? "cursor-pointer bg-[#006B2E] text-white hover:bg-[#005825]"
                : "cursor-not-allowed bg-[#006B2E]/65 text-white/90"
                }`}
            >
              <span>{isSignup ? "Verify and Create account" : "Verify and Log in"}</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </button>
          </form>
        )}

        {/* Subtle bottom green wave */}
        <svg
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-8 w-full"
          viewBox="0 0 440 32"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,18 C90,2 180,30 280,14 C350,2 400,20 440,12 L440,32 L0,32 Z"
            fill="#ECFDF5"
          />
        </svg>
      </div>
    </div>
  );
}
