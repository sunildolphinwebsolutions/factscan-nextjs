"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useOtpLogin } from "@/hooks/useOtpLogin";
import type { AuthModalMode } from "@/store/useAuthModalStore";
import { OTP_LENGTH } from "@/types/auth";
import SignupConsentStep from "./auth/SignupConsentStep";
import SignupNameStep from "./auth/SignupNameStep";
import SignupGenderStep, { GenderOption } from "./auth/SignupGenderStep";
import SignupAgeStep from "./auth/SignupAgeStep";
import SignupHeightStep, { HeightUnit } from "./auth/SignupHeightStep";
import SignupWeightStep from "./auth/SignupWeightStep";
import SignupActivityStep, { ActivityLevel } from "./auth/SignupActivityStep";
import SignupHealthPriorityStep, {
  HealthPriorityOption,
} from "./auth/SignupHealthPriorityStep";
import SignupDietStep, { DietPreference } from "./auth/SignupDietStep";
import SignupAllergiesStep, {
  FoodAllergyOption,
} from "./auth/SignupAllergiesStep";
import LocationPermissionPopup from "./auth/LocationPermissionPopup";
import SignupCompleteStep from "./auth/SignupCompleteStep";
import ReferralCodePopup from "./auth/ReferralCodePopup";

export type AuthModalStep =
  | "phone"
  | "otp"
  | "consent"
  | "name"
  | "gender"
  | "age"
  | "height"
  | "weight"
  | "activity"
  | "health-priority"
  | "diet"
  | "allergies"
  | "complete";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Only changes the wording; the API decides login vs. signup. */
  mode?: AuthModalMode;
  /** Runs when the modal closes after a successful login. */
  onAuthenticated?: () => void;
}

const EMPTY_OTP = Array.from({ length: OTP_LENGTH }, () => "");

function formatIndianPhone(digits: string): string {
  const clean = digits.replace(/\D/g, "").slice(0, 10);
  if (clean.length <= 5) return clean;
  return `${clean.slice(0, 5)} ${clean.slice(5)}`;
}

export default function LoginModal({
  isOpen,
  onClose,
  mode = "login",
  onAuthenticated,
}: LoginModalProps) {
  const isSignup = mode === "signup";
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState<AuthModalStep>("phone");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [otp, setOtp] = useState<string[]>(EMPTY_OTP);
  const [resendSeconds, setResendSeconds] = useState(29);
  const [expandedConsents, setExpandedConsents] = useState<
    Record<string, boolean>
  >({});
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState<GenderOption | null>(null);
  const [age, setAge] = useState(25);
  const [dob, setDob] = useState("");
  const [heightCm, setHeightCm] = useState(159);
  const [heightUnit, setHeightUnit] = useState<HeightUnit>("cm");
  const [weightKg, setWeightKg] = useState(59);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel | null>(
    null
  );
  const [healthPriority, setHealthPriority] =
    useState<HealthPriorityOption | null>(null);
  const [dietPreference, setDietPreference] = useState<DietPreference | null>(
    null
  );
  const [allergies, setAllergies] = useState<FoodAllergyOption[]>([]);
  const [showLocationPopup, setShowLocationPopup] = useState(false);
  const [showReferralPopup, setShowReferralPopup] = useState(false);

  const otpLogin = useOtpLogin();
  const { reset: resetOtpLogin, isRequestingOtp, isVerifying } = otpLogin;
  /** Set once the OTP is verified (the auth cookie exists from then on). */
  const authenticatedRef = useRef(false);

  // Closing after a successful login (even mid-onboarding) continues the
  // action that opened the modal, e.g. checkout.
  const handleClose = () => {
    if (isVerifying) return;
    const wasAuthenticated = authenticatedRef.current;
    onClose();
    if (wasAuthenticated) onAuthenticated?.();
  };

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
        setOtp(EMPTY_OTP);
        setExpandedConsents({});
        resetOtpLogin();
        authenticatedRef.current = false;
        setFullName("");
        setGender(null);
        setAge(25);
        setDob("");
        setHeightCm(159);
        setHeightUnit("cm");
        setWeightKg(59);
        setActivityLevel(null);
        setHealthPriority(null);
        setDietPreference(null);
        setAllergies([]);
        setShowLocationPopup(false);
        setShowReferralPopup(false);
      }, 450);
      return () => clearTimeout(timer);
    }
  }, [isOpen, resetOtpLogin]);

  // Focus input when modal opens or step changes
  useEffect(() => {
    if (!visible) return;
    if (step !== "phone" && step !== "otp") return;
    const timer = setTimeout(() => {
      if (step === "phone") {
        phoneInputRef.current?.focus();
      } else {
        otpRefs.current[0]?.focus();
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [visible, step]);

  // Close on Escape (dismisses active overlay popup cleanly)
  const handleCloseRef = useRef(handleClose);
  useEffect(() => {
    handleCloseRef.current = handleClose;
  });
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (showLocationPopup) {
        setShowLocationPopup(false);
      } else {
        // Also covers the referral popup: skipping it finishes signup.
        setShowReferralPopup(false);
        handleCloseRef.current();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, showLocationPopup]);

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
  const canSendOtp = isPhoneValid && !isRequestingOtp;
  const canVerify = isOtpValid && !isVerifying;

  const goToOtpStep = () => {
    setResendSeconds(29);
    setOtp(EMPTY_OTP);
    setStep("otp");
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isRequestingOtp) return;
    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
    setPhoneDigits(digits);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSendOtp) return;
    const next = await otpLogin.start(phoneDigits);
    if (next === "consent") {
      setExpandedConsents({});
      setStep("consent");
    } else if (next === "otp") {
      goToOtpStep();
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < OTP_LENGTH - 1) {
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
      .slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = [...EMPTY_OTP];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setOtp(next);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    otpRefs.current[focusIdx]?.focus();
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canVerify) return;
    const result = await otpLogin.verify(phoneDigits, otp);
    if (!result) {
      setOtp(EMPTY_OTP);
      otpRefs.current[0]?.focus();
      return;
    }
    authenticatedRef.current = true;
    if (result.onboarding_completed) {
      onClose();
      onAuthenticated?.();
      return;
    }
    // TEMPORARY (see AGENTS.md): UI-only onboarding until the dynamic onboarding API.
    setStep("name");
  };

  const handleToggleConsent = (key: string) => {
    setExpandedConsents((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleConsentContinue = async () => {
    if (!otpLogin.canAcceptConsents || isRequestingOtp) return;
    if (await otpLogin.acceptConsents(phoneDigits)) {
      goToOtpStep();
    }
  };

  const handleNameSubmit = () => {
    const trimmed = fullName.trim();
    if (trimmed.length < 2) return;
    setStep("gender");
  };

  const handleGenderNext = () => {
    if (!gender) return;
    setStep("age");
  };

  const handleAgeNext = () => {
    setStep("height");
  };

  const handleHeightNext = () => {
    setStep("weight");
  };

  const handleWeightNext = () => {
    setStep("activity");
  };

  const handleActivityNext = () => {
    if (!activityLevel) return;
    setStep("health-priority");
  };

  const handleHealthPriorityNext = () => {
    setStep("diet");
  };

  const handleDietNext = () => {
    if (!dietPreference) return;
    setStep("allergies");
  };

  const handleToggleAllergy = (value: FoodAllergyOption) => {
    setAllergies((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  };

  const handleAllergiesFinish = () => {
    setShowLocationPopup(true);
  };

  const handleLocationSelect = () => {
    setShowLocationPopup(false);
    setStep("complete");
  };

  // TEMPORARY (see AGENTS.md): onboarding answers are not saved yet; the
  // dynamic onboarding API comes in the next phase.
  const finalizeSignup = () => {
    setShowReferralPopup(false);
    handleClose();
  };

  const handleCompleteStart = () => {
    setShowReferralPopup(true);
  };

  const formattedTimer = `0:${String(resendSeconds).padStart(2, "0")}`;

  const modalMaxWidthClass =
    step === "consent"
      ? "max-w-[460px] sm:max-w-[500px] md:max-w-[520px]"
      : step === "gender" ||
        step === "activity" ||
        step === "health-priority" ||
        step === "allergies" ||
        step === "complete"
        ? "max-w-[460px] sm:max-w-[520px] md:max-w-[540px]"
        : step === "name" ||
          step === "age" ||
          step === "height" ||
          step === "weight" ||
          step === "diet"
          ? "max-w-[446px] sm:max-w-[468px]"
          : "max-w-[446px] sm:max-w-[456px]";

  const dialogAriaLabel =
    step === "consent"
      ? "Consent Required"
      : step === "name"
        ? "Enter your name"
        : step === "gender"
          ? "Select your gender"
          : step === "age"
            ? "Select your age"
            : step === "height"
              ? "Select your height"
              : step === "weight"
                ? "Select your weight"
                : step === "activity"
                  ? "Select your activity level"
                  : step === "health-priority"
                    ? "Select your current health priority"
                    : step === "diet"
                      ? "Select your diet preference"
                      : step === "allergies"
                        ? "Select your food allergies"
                        : step === "complete"
                          ? "Your health profile is all set"
                          : isSignup
                            ? "Create your FactsScan account"
                            : "Log in to FactsScan";

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-2 transition-opacity duration-300 ease-out min-[380px]:p-3 sm:p-4 ${visible ? "opacity-100" : "opacity-0"
        }`}
      role="dialog"
      aria-modal="true"
      aria-label={dialogAriaLabel}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={handleClose}
      />

      {/* Modal Card - zooms out from deep center of the screen */}
      <div
        style={{ fontFamily: '"Red Hat Display", system-ui, sans-serif' }}
        className={`relative z-10 flex max-h-[94dvh] w-full origin-center flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.18)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:max-h-[90dvh] sm:rounded-[26px] ${modalMaxWidthClass} ${visible ? "scale-100 opacity-100" : "scale-[0.15] opacity-0"
          }`}
      >
        {step === "consent" && otpLogin.consentSettings ? (
          <SignupConsentStep
            settings={otpLogin.consentSettings}
            expandedKeys={expandedConsents}
            onToggleExpand={handleToggleConsent}
            checks={otpLogin.consentChecks}
            onChangeCheck={otpLogin.setConsentCheck}
            canContinue={otpLogin.canAcceptConsents}
            isSubmitting={isRequestingOtp}
            onCancel={() => setStep("phone")}
            onClose={handleClose}
            onContinue={() => void handleConsentContinue()}
          />
        ) : step === "name" ? (
          <div className="min-h-0 overflow-y-auto overscroll-contain">
            <SignupNameStep
              name={fullName}
              onChangeName={setFullName}
              onBack={() => setStep("consent")}
              onSubmit={handleNameSubmit}
              onClose={handleClose}
              autoFocus={visible}
            />
          </div>
        ) : step === "gender" ? (
          <div className="min-h-0 overflow-y-auto overscroll-contain">
            <SignupGenderStep
              gender={gender}
              onChangeGender={setGender}
              onBack={() => setStep("name")}
              onNext={handleGenderNext}
              onClose={handleClose}
              currentStep={1}
              totalSteps={7}
            />
          </div>
        ) : step === "age" ? (
          <div className="min-h-0 overflow-y-auto overscroll-contain">
            <SignupAgeStep
              age={age}
              dob={dob}
              onChangeAge={setAge}
              onChangeDob={setDob}
              onBack={() => setStep("gender")}
              onNext={handleAgeNext}
              onClose={handleClose}
              currentStep={2}
              totalSteps={7}
            />
          </div>
        ) : step === "height" ? (
          <div className="min-h-0 overflow-y-auto overscroll-contain">
            <SignupHeightStep
              heightCm={heightCm}
              unit={heightUnit}
              onChangeHeightCm={setHeightCm}
              onChangeUnit={setHeightUnit}
              onBack={() => setStep("age")}
              onNext={handleHeightNext}
              onClose={handleClose}
              currentStep={3}
              totalSteps={7}
            />
          </div>
        ) : step === "weight" ? (
          <div className="min-h-0 overflow-y-auto overscroll-contain">
            <SignupWeightStep
              weightKg={weightKg}
              onChangeWeightKg={setWeightKg}
              onBack={() => setStep("height")}
              onNext={handleWeightNext}
              onClose={handleClose}
              currentStep={4}
              totalSteps={7}
            />
          </div>
        ) : step === "activity" ? (
          <div className="min-h-0 overflow-y-auto overscroll-contain">
            <SignupActivityStep
              activityLevel={activityLevel}
              onChangeActivityLevel={setActivityLevel}
              onBack={() => setStep("weight")}
              onNext={handleActivityNext}
              onClose={handleClose}
              currentStep={5}
              totalSteps={7}
            />
          </div>
        ) : step === "health-priority" ? (
          <div className="min-h-0 overflow-y-auto overscroll-contain">
            <SignupHealthPriorityStep
              healthPriority={healthPriority}
              onChangeHealthPriority={setHealthPriority}
              onBack={() => setStep("activity")}
              onNext={handleHealthPriorityNext}
              onClose={handleClose}
              currentStep={6}
              totalSteps={7}
            />
          </div>
        ) : step === "diet" ? (
          <div className="min-h-0 overflow-y-auto overscroll-contain">
            <SignupDietStep
              dietPreference={dietPreference}
              onChangeDietPreference={setDietPreference}
              onBack={() => setStep("health-priority")}
              onNext={handleDietNext}
              onClose={handleClose}
              currentStep={7}
              totalSteps={7}
            />
          </div>
        ) : step === "allergies" ? (
          <SignupAllergiesStep
            selectedAllergies={allergies}
            onToggleAllergy={handleToggleAllergy}
            onBack={() => setStep("diet")}
            onFinish={handleAllergiesFinish}
            onClose={handleClose}
          />
        ) : step === "complete" ? (
          <div className="min-h-0 overflow-y-auto overscroll-contain">
            <SignupCompleteStep
              gender={gender}
              age={age}
              heightCm={heightCm}
              weightKg={weightKg}
              activityLevel={activityLevel}
              healthPriority={healthPriority}
              onStart={handleCompleteStart}
              onClose={handleClose}
            />
          </div>
        ) : (
          <div className="relative z-10 min-h-0 overflow-y-auto overscroll-contain px-3.5 pt-3.5 pb-6 min-[400px]:px-5 min-[400px]:pt-4 min-[400px]:pb-7 sm:px-6 sm:pt-6 sm:pb-9">
            {step === "phone" ? (
              <form onSubmit={(e) => void handleSendOtp(e)} noValidate>
                {/* Top Bar: Welcome text + Close */}
                <div className="flex items-center justify-between gap-2">
                  <p className="min-w-0 truncate text-[12px] font-medium text-[#4B5563] min-[400px]:text-[13px] sm:text-[14px]">
                    {isSignup ? "Join " : "Welcome back to "}
                    <span className="font-bold text-[#111827]">FactsScan</span>
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label={isSignup ? "Close signup modal" : "Close login modal"}
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#374151] transition hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none"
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
                      className="sm:h-[18px] sm:w-[18px]"
                    >
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Hero Row: Heading + Tilted Phone Barcode Illustration */}
                <div className="mt-2.5 flex items-center justify-between gap-2.5 min-[400px]:mt-3.5 min-[400px]:gap-3 sm:mt-5">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-balance text-[19px] leading-[1.15] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[22px] sm:text-[26px]">
                      {isSignup ? "Create your " : "Log in to "}
                      <span className="text-[#006B2E]">
                        {isSignup ? "account" : "FactsScan"}
                      </span>
                    </h2>
                    <p className="mt-1 max-w-[30ch] text-[12px] leading-[1.35] text-[#4B5563] min-[400px]:mt-1.5 min-[400px]:text-[13px] sm:text-[14px]">
                      {isSignup
                        ? "Enter your mobile number to get started with FactsScan for free."
                        : "Enter your mobile number to continue with FactsScan."}
                    </p>
                  </div>

                  {/* Tilted phone with barcode scanner */}
                  <div className="relative flex h-[54px] w-[54px] shrink-0 items-center justify-center min-[400px]:h-[72px] min-[400px]:w-[72px] sm:h-[88px] sm:w-[88px]">
                    <div className="absolute inset-0.5 rounded-full bg-[#DCFCE7]/70 blur-[2px] sm:inset-1" />
                    <div className="relative flex h-[50px] w-[35px] rotate-[6deg] flex-col items-center justify-center rounded-[8px] border-[2px] border-[#15803D] bg-white shadow-sm min-[400px]:h-[66px] min-[400px]:w-[45px] min-[400px]:rounded-[10px] sm:h-[76px] sm:w-[52px] sm:rounded-[11px] sm:border-[2.5px]">
                      <div className="absolute top-1 h-[2px] w-3 rounded-full bg-[#15803D]/50 min-[400px]:top-1.5 min-[400px]:w-3.5 sm:h-[2.5px] sm:w-4" />
                      <div className="relative flex items-center justify-center px-1 py-1.5 sm:px-1.5 sm:py-2">
                        <div className="flex h-4 items-end gap-[1px] min-[400px]:h-5 min-[400px]:gap-[1.5px] sm:h-6">
                          <span className="h-4 w-[1.5px] bg-[#111827] min-[400px]:h-5 min-[400px]:w-[2px] sm:h-6" />
                          <span className="h-3 w-[1px] bg-[#111827] min-[400px]:h-3.5 sm:h-4" />
                          <span className="h-4 w-[1.5px] bg-[#111827] min-[400px]:h-5 min-[400px]:w-[2px] sm:h-6" />
                          <span className="h-3.5 w-[1px] bg-[#111827] min-[400px]:h-4 min-[400px]:w-[1.5px] sm:h-5" />
                          <span className="h-4 w-[1px] bg-[#111827] min-[400px]:h-5 sm:h-6" />
                          <span className="h-4 w-[1.5px] bg-[#111827] min-[400px]:h-5 min-[400px]:w-[2px] sm:h-6" />
                          <span className="h-3 w-[1px] bg-[#111827] min-[400px]:h-3.5 sm:h-4" />
                          <span className="h-4 w-[1.5px] bg-[#111827] min-[400px]:h-5 min-[400px]:w-[2px] sm:h-6" />
                        </div>
                        <div className="absolute top-1/2 -left-1 -right-1 h-[1.5px] -translate-y-1/2 rounded-full bg-[#22C55E] shadow-[0_0_6px_#22C55E] sm:h-[2px]" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mobile Number Input */}
                <div className="mt-3 min-[400px]:mt-4 sm:mt-5">
                  <label
                    htmlFor="login-mobile-number"
                    className="block text-[12.5px] font-bold text-[#111827] min-[400px]:text-[13.5px] sm:text-[14.4px]"
                  >
                    Mobile Number
                  </label>
                  <div className="mt-1.5 flex h-[44px] items-center rounded-[12px] border-[1.5px] border-[#CFDDD4] bg-white px-2.5 transition focus-within:border-[#00A859] focus-within:shadow-[0_0_0_3px_rgba(0,178,73,0.12)] min-[400px]:mt-2 min-[400px]:h-[50px] min-[400px]:rounded-[13px] min-[400px]:px-3 sm:h-[56px] sm:rounded-[14px] sm:px-3.5">
                    <div className="flex shrink-0 items-center gap-1 pr-2 min-[400px]:gap-1.5 min-[400px]:pr-2.5">
                      <span
                        className="inline-flex h-3.5 w-5 flex-col overflow-hidden rounded-[2px] border border-black/10 min-[400px]:h-4 min-[400px]:w-5.5"
                        aria-hidden="true"
                      >
                        <span className="h-1/3 w-full bg-[#FF9933]" />
                        <span className="flex h-1/3 w-full items-center justify-center bg-white">
                          <span className="h-1 w-1 rounded-full bg-[#000080]" />
                        </span>
                        <span className="h-1/3 w-full bg-[#138808]" />
                      </span>
                      <svg
                        width="11"
                        height="11"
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
                      <span className="text-[13px] font-bold text-[#111827] min-[400px]:text-[14px] sm:text-[14.5px]">
                        +91
                      </span>
                    </div>

                    <div className="h-4 w-px shrink-0 bg-[#E5E7EB] min-[400px]:h-5" />

                    <input
                      ref={phoneInputRef}
                      id="login-mobile-number"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      placeholder="Enter mobile number"
                      value={formatIndianPhone(phoneDigits)}
                      onChange={handlePhoneChange}
                      readOnly={isRequestingOtp}
                      className="min-w-0 flex-1 bg-transparent pl-2.5 text-[16px] font-medium tracking-wide text-black placeholder:text-[13px] placeholder:tracking-normal placeholder:text-[#9CA3AF] focus:outline-none min-[400px]:pl-3 min-[400px]:placeholder:text-[14.5px] sm:placeholder:text-[15.5px]"
                    />
                  </div>
                </div>

                {/* Send OTP Button */}
                <button
                  type="submit"
                  disabled={!canSendOtp}
                  aria-busy={isRequestingOtp}
                  className={`mt-3 flex h-[42px] w-full items-center justify-center gap-2 rounded-[12px] text-[14px] font-semibold transition min-[400px]:mt-4 min-[400px]:h-[48px] min-[400px]:rounded-[13px] min-[400px]:text-[15px] sm:h-[54px] sm:rounded-[14px] sm:text-[16px] ${canSendOtp
                    ? "cursor-pointer bg-[#006B2E] text-white hover:bg-[#005825]"
                    : isRequestingOtp
                      ? "cursor-wait bg-[#006B2E]/80 text-white"
                      : "cursor-not-allowed bg-[#E5EBE7] text-[#7D9186]"
                    }`}
                >
                  {isRequestingOtp ? (
                    <>
                      <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                      <span>Please wait…</span>
                    </>
                  ) : (
                    <>
                      <span>Send OTP</span>
                      <span aria-hidden="true">&rarr;</span>
                    </>
                  )}
                </button>

                {/* "or" Divider */}
                <div className="my-2.5 flex items-center gap-2.5 min-[400px]:my-3.5 min-[400px]:gap-3 sm:my-4">
                  <div className="h-px flex-1 bg-[#E5E7EB]" />
                  <span className="text-[11.5px] font-medium text-[#6B7280] min-[400px]:text-[12.5px]">
                    or
                  </span>
                  <div className="h-px flex-1 bg-[#E5E7EB]" />
                </div>

                {/* New to FactsScan? App Banner (compact single row on all screens) */}
                <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[#F2FBF5] px-2.5 py-2 min-[400px]:gap-3 min-[400px]:rounded-[14px] min-[400px]:px-3.5 min-[400px]:py-2.5 sm:py-3">
                  <div className="flex min-w-0 flex-1 items-center gap-2 min-[400px]:gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-[#DCFCE7] bg-white min-[400px]:h-9 min-[400px]:w-9 min-[400px]:rounded-[10px] sm:h-10 sm:w-10">
                      <img
                        src="/images/login/lemon-mascot.png"
                        alt="FactsScan Mascot"
                        className="h-6 w-6 object-contain min-[400px]:h-7 min-[400px]:w-7 sm:h-8 sm:w-8"
                      />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <p className="truncate text-[11.5px] font-bold text-[#111827] min-[400px]:text-[12.5px] sm:text-[13px]">
                        New to FactsScan?
                      </p>
                      <p className="mt-0.5 text-[10.5px] leading-tight text-[#4B5563] min-[400px]:text-[11px] sm:text-[11.5px]">
                        Download the app to get started.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/#download"
                    onClick={handleClose}
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-[9px] border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-[#006B2E] shadow-xs transition hover:border-[#006B2E]/40 hover:bg-[#F0FDF4] min-[400px]:gap-1.5 min-[400px]:rounded-[10px] min-[400px]:px-3 min-[400px]:text-[12px]"
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="sm:h-[13px] sm:w-[13px]"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" x2="12" y1="15" y2="3" />
                    </svg>
                    <span className="min-[380px]:hidden">Get App</span>
                    <span className="hidden min-[380px]:inline">Get the App</span>
                  </Link>
                </div>

                {/* Terms */}
                <p className="mt-2.5 text-[11px] leading-[1.35] text-[#374151] min-[400px]:mt-3.5 min-[400px]:text-[12px] sm:mt-4 sm:text-[13px] sm:leading-relaxed">
                  By continuing, you agree to our{" "}
                  <Link
                    href="/terms"
                    onClick={handleClose}
                    className="font-bold text-[#111827] hover:underline"
                  >
                    Terms of use
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    onClick={handleClose}
                    className="font-bold text-[#111827] hover:underline"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
              </form>
            ) : (
              <form onSubmit={(e) => void handleVerify(e)} noValidate>
                {/* Top Bar: Back Button + 2-Step Indicator + Close */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setStep("phone")}
                    disabled={isVerifying}
                    aria-label="Back to mobile number"
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[9px] bg-[#ECFDF5] text-[#111827] transition hover:bg-[#D1FAE5] sm:h-9 sm:w-9 sm:rounded-[10px]"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="sm:h-[17px] sm:w-[17px]"
                    >
                      <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                  </button>

                  {/* Progress indicator */}
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-5 rounded-full bg-[#BBF7D0]" />
                    <span className="h-1.5 w-6 rounded-full bg-[#15803D]" />
                    {isSignup && (
                      <>
                        <span className="h-1.5 w-3 rounded-full bg-[#E5E7EB]" />
                        <span className="h-1.5 w-3 rounded-full bg-[#E5E7EB]" />
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label={isSignup ? "Close signup modal" : "Close login modal"}
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#374151] transition hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none"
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
                      className="sm:h-[18px] sm:w-[18px]"
                    >
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Hero Row: Verify your number + Shield Check Image */}
                <div className="mt-3 flex items-center justify-between gap-2.5 min-[400px]:mt-4 min-[400px]:gap-3 sm:mt-6">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[19px] leading-tight font-extrabold tracking-tight text-[#111827] min-[400px]:text-[22px] sm:text-[25px]">
                      Verify your number
                    </h2>
                    <p className="mt-1 text-[12px] text-[#4B5563] min-[400px]:text-[13px] sm:mt-1.5 sm:text-[13.5px]">
                      Enter the 4-digit code we sent to
                    </p>
                    <p className="mt-0.5 text-[13px] font-bold text-[#111827] min-[400px]:text-[14px] sm:text-[14.5px]">
                      +91 {formatIndianPhone(phoneDigits)}
                    </p>
                  </div>

                  <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F2FBF5] min-[400px]:h-[64px] min-[400px]:w-[64px] sm:h-[82px] sm:w-[82px]">
                    <img
                      src="/images/login/shield-check.jpg"
                      alt="Verified security shield"
                      className="h-full w-full object-cover mix-blend-multiply"
                    />
                  </div>
                </div>

                {/* 4-digit OTP boxes */}
                <div className="mt-4 grid grid-cols-4 gap-2 min-[400px]:mt-5 min-[400px]:gap-2.5 sm:mt-6 sm:gap-3">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={idx === 0 ? "one-time-code" : "off"}
                      maxLength={1}
                      aria-label={`Digit ${idx + 1}`}
                      value={digit}
                      disabled={isVerifying}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      onPaste={handleOtpPaste}
                      className="h-[44px] w-full min-w-0 rounded-[11px] border border-[#D1D5DB] bg-white text-center text-[18px] font-bold text-[#111827] transition focus:border-[#15803D] focus:ring-3 focus:ring-[#DCFCE7] focus:outline-none min-[400px]:h-[50px] min-[400px]:rounded-[12px] min-[400px]:text-[20px] sm:h-[58px] sm:text-[22px]"
                    />
                  ))}
                </div>

                {/* Resend row */}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[12px] min-[400px]:mt-4 min-[400px]:text-[13px] sm:mt-5">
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
                      className="cursor-pointer font-bold text-[#006B2E] hover:underline"
                    >
                      Resend code
                    </button>
                  )}
                </div>

                {/* Verify and Log in / Create account button */}
                <button
                  type="submit"
                  disabled={!canVerify}
                  aria-busy={isVerifying}
                  className={`mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] px-3 py-2 text-center text-[14px] leading-tight font-semibold transition min-[400px]:min-h-[48px] min-[400px]:text-[15px] sm:mt-5 sm:min-h-[52px] sm:text-[16px] ${canVerify
                    ? "cursor-pointer bg-[#006B2E] text-white hover:bg-[#005825]"
                    : "cursor-not-allowed bg-[#006B2E]/65 text-white/90"
                    }`}
                >
                  {isVerifying ? (
                    <>
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      <span>Verifying…</span>
                    </>
                  ) : (
                    <>
                      <span>{isSignup ? "Verify and Create account" : "Verify and Log in"}</span>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="sm:h-4 sm:w-4"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Subtle bottom green wave pinned to card bottom on phone & otp steps */}
        {(step === "phone" || step === "otp") && (
          <svg
            className="pointer-events-none absolute right-0 bottom-0 left-0 z-0 h-4 w-full min-[400px]:h-5 sm:h-7"
            viewBox="0 0 440 32"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0,18 C90,2 180,30 280,14 C350,2 400,20 440,12 L440,32 L0,32 Z"
              fill="#ECFDF5"
            />
          </svg>
        )}
      </div>

      {/* Location Permission Overlay Popup (shown after Allergies Finish) */}
      {showLocationPopup && (
        <LocationPermissionPopup
          onSelect={handleLocationSelect}
          onDismiss={() => setShowLocationPopup(false)}
        />
      )}

      {/* Referral Code Overlay Popup (shown after Health Profile Complete) */}
      {showReferralPopup && (
        <ReferralCodePopup
          onSubmit={() => finalizeSignup()}
          onSkip={() => finalizeSignup()}
        />
      )}
    </div>
  );
}
