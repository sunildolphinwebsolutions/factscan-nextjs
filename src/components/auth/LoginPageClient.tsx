"use client";

import { Suspense, useEffect, useLayoutEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import BackButton from "@/components/common/BackButton";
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
  text: "Know what's really in your food and make choices that fit your health.",
};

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
      isCentered
      action={
        step === "phone" ? (
          <Suspense fallback={<BackButton label="Back" href={ROUTES.home} replace />}>
            <BackToPreviousPage />
          </Suspense>
        ) : (
          <BackButton
            label="Change number"
            onClick={() => setStep("phone")}
            disabled={isRequestingOtp || isLeaving}
          />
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

/** Reads the URL, so it needs a Suspense boundary around it. */
function BackToPreviousPage() {
  return (
    <BackButton label="Back" href={getReturnPath(useSearchParams())} replace />
  );
}
