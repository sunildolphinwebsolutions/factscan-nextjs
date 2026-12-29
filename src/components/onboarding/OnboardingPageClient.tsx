"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import AuthSplitLayout from "@/components/auth/AuthSplitLayout";
import OnboardingExitButton from "@/components/auth/OnboardingExitButton";
import OnboardingFlow from "@/components/auth/OnboardingFlow";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useLogout } from "@/hooks/useLogout";
import { getReturnPath } from "@/lib/auth/returnPath";
import { clearOnboardingDraft, loadOnboardingDraft } from "@/lib/onboarding/draft";
import type { OnboardingStep } from "@/lib/onboarding/steps";
import { ROUTES } from "@/lib/routes";
import type { SessionCustomer } from "@/types/auth";
import { STEP_MESSAGES } from "./stepMessages";

/** These steps show card grids and need more room. */
const WIDE_STEPS: readonly OnboardingStep[] = [
  "gender",
  "activity",
  "health-priority",
  "allergies",
  "complete",
];

/**
 * Full-screen mandatory onboarding, in the same layout as `/login`. `src/proxy.ts` keeps the user here until it is saved, so
 * this page does not have to guard anything itself.
 */
export default function OnboardingPageClient() {
  const router = useRouter();
  const session = useAuthSession();
  const isLoggedOut = session.isLoaded && !session.isAuthenticated;

  // Logged out here or in another tab, or the token expired.
  useEffect(() => {
    if (!isLoggedOut) return;
    clearOnboardingDraft();
    router.replace(ROUTES.home);
  }, [isLoggedOut, router]);

  if (session.isAuthenticated) {
    // Keyed: never carry one customer's answers over to the next login.
    return (
      <OnboardingScreen
        key={session.customer?.id}
        customer={session.customer}
      />
    );
  }

  return (
    <OnboardingLayout step="name">
      <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
        {session.isError ? (
          <>
            <p role="alert" className="text-[14px] font-semibold text-[#B91C1C]">
              We couldn&apos;t load your account. Please try again.
            </p>
            <button
              type="button"
              onClick={() => void session.retry()}
              className="cursor-pointer rounded-[10px] border border-fs-app-green px-4 py-2 text-[13.5px] font-bold text-fs-app-green transition hover:bg-fs-app-mint"
            >
              Try again
            </button>
          </>
        ) : (
          <Loader2
            size={26}
            className="animate-spin text-fs-app-green"
            aria-label="Loading"
          />
        )}
      </div>
    </OnboardingLayout>
  );
}

function OnboardingScreen({ customer }: { customer: SessionCustomer | null }) {
  const { logout, isLoggingOut } = useLogout();
  const [draft] = useState(() =>
    customer ? loadOnboardingDraft(customer.id) : null
  );
  const [step, setStep] = useState<OnboardingStep>(draft?.step ?? "name");

  // A full page load, so nothing cached while onboarding was pending is reused.
  const handleFinished = () => {
    window.location.replace(
      getReturnPath(new URLSearchParams(window.location.search))
    );
  };

  return (
    <OnboardingLayout
      step={step}
      action={
        step !== "complete" && (
          <OnboardingExitButton onClick={() => logout()} isBusy={isLoggingOut} />
        )
      }
    >
      <OnboardingFlow
        step={step}
        onStepChange={setStep}
        customerId={customer?.id ?? null}
        initialName={customer?.name ?? ""}
        draft={draft}
        onFinished={handleFinished}
      />
    </OnboardingLayout>
  );
}

interface OnboardingLayoutProps {
  step: OnboardingStep;
  /** Top-right action. */
  action?: React.ReactNode;
  children: React.ReactNode;
}

function OnboardingLayout({ step, action, children }: OnboardingLayoutProps) {
  return (
    <AuthSplitLayout
      heading="Set up your health profile"
      side={STEP_MESSAGES[step]}
      action={action}
      isWide={WIDE_STEPS.includes(step)}
    >
      {children}
    </AuthSplitLayout>
  );
}
