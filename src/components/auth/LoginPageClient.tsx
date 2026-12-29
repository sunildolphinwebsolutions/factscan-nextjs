"use client";

import { Suspense, useEffect, useLayoutEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useOtpLogin } from "@/hooks/useOtpLogin";
import { buildOnboardingPath, getReturnPath } from "@/lib/auth/returnPath";
import { ROUTES } from "@/lib/routes";
import AuthSplitLayout, { type AuthSideMessage } from "./AuthSplitLayout";
import LoginOtpStep from "./LoginOtpStep";
import LoginPhoneStep from "./LoginPhoneStep";
import SignupConsentStep from "./SignupConsentStep";

type LoginStep = "phone" | "consent" | "otp";

const SIDE_MESSAGE: AuthSideMessage = {
  title: "See beyond the label",
  text: "Log in or sign up with your mobile number. New here? We'll set up your health profile right after.",
};

const BACK_CLASS =
  "-ml-2 flex h-11 shrink-0 cursor-pointer items-center gap-1 rounded-full pr-4 pl-2 text-[14px] font-bold text-[#374151] transition hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60";

/**
 * Full-page login and signup: mobile number → consents (if the API asks for
 * them) → OTP. New users continue to `/onboarding`, which has the same layout;
 * everyone else returns to the page they came from (`?next=`).
 */
export default function LoginPageClient() {
  const router = useRouter();
  const { isAuthenticated, onboardingCompleted } = useAuthSession();
  const {
    consentSettings,
    consentChecks,
    setConsentCheck,
    canAcceptConsents,
    start,
    acceptConsents,
    verify,
    reset: resetConsent,
    isRequestingOtp,
    isVerifying,
  } = useOtpLogin();

  const [step, setStep] = useState<LoginStep>("phone");
  const [mobile, setMobile] = useState("");
  /** The open consent item. `undefined` = not touched yet: the first one. */
  const [openConsentKey, setOpenConsentKey] = useState<
    string | null | undefined
  >(undefined);

  // The session changes as soon as the OTP is verified (or by a login in
  // another tab). A client-side navigation, so the layout stays in place.
  useEffect(() => {
    if (!isAuthenticated) return;
    const returnPath = getReturnPath(
      new URLSearchParams(window.location.search)
    );
    router.replace(
      onboardingCompleted ? returnPath : buildOnboardingPath(returnPath)
    );
  }, [isAuthenticated, onboardingCompleted, router]);

  // Next.js keeps visited pages alive but hidden (Cache Components), so clear
  // the number and the step when leaving: the next visit starts fresh.
  useLayoutEffect(
    () => () => {
      setStep("phone");
      setMobile("");
      setOpenConsentKey(undefined);
      resetConsent();
    },
    [resetConsent]
  );

  const handleSubmitMobile = async () => {
    const next = await start(mobile);
    if (!next) return;
    setOpenConsentKey(undefined);
    setStep(next);
  };

  const handleAcceptConsents = async () => {
    if (await acceptConsents(mobile)) setStep("otp");
  };

  // Stay busy until the next page is shown.
  const isLeaving = isVerifying || isAuthenticated;

  const expandedConsentKey =
    openConsentKey === undefined
      ? (consentSettings?.consents[0]?.key ?? null)
      : openConsentKey;

  return (
    <AuthSplitLayout
      heading="Log in or sign up to FactsScan"
      side={SIDE_MESSAGE}
      actionPosition="start"
      isWide={step === "consent"}
      action={
        step === "phone" ? (
          <Suspense fallback={<BackLink href={ROUTES.home} />}>
            <BackToPreviousPage />
          </Suspense>
        ) : (
          <button
            type="button"
            onClick={() => setStep("phone")}
            disabled={isRequestingOtp || isLeaving}
            className={BACK_CLASS}
          >
            <ChevronLeft size={20} strokeWidth={2.2} aria-hidden="true" />
            Change number
          </button>
        )
      }
    >
      {step === "consent" && consentSettings ? (
        <SignupConsentStep
          settings={consentSettings}
          expandedKey={expandedConsentKey}
          onToggleExpand={(key) =>
            setOpenConsentKey(expandedConsentKey === key ? null : key)
          }
          checks={consentChecks}
          onChangeCheck={setConsentCheck}
          canContinue={canAcceptConsents}
          isSubmitting={isRequestingOtp}
          onCancel={() => setStep("phone")}
          onContinue={() => void handleAcceptConsents()}
        />
      ) : (
        <div className="min-h-0 overflow-y-auto overscroll-contain">
          {step === "otp" ? (
            <LoginOtpStep
              mobile={mobile}
              onVerify={async (digits) =>
                (await verify(mobile, digits)) !== null
              }
              isVerifying={isLeaving}
            />
          ) : (
            <LoginPhoneStep
              mobile={mobile}
              onChangeMobile={setMobile}
              onSubmit={() => void handleSubmitMobile()}
              isSubmitting={isRequestingOtp || isLeaving}
            />
          )}
        </div>
      )}
    </AuthSplitLayout>
  );
}

function BackLink({ href }: { href: string }) {
  return (
    <Link href={href} replace className={BACK_CLASS}>
      <ChevronLeft size={20} strokeWidth={2.2} aria-hidden="true" />
      Back
    </Link>
  );
}

/** Reads the URL, so it needs a Suspense boundary around it. */
function BackToPreviousPage() {
  return <BackLink href={getReturnPath(useSearchParams())} />;
}
