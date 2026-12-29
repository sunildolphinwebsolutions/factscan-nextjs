"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import OnboardingExitButton from "@/components/auth/OnboardingExitButton";
import OnboardingFlow from "@/components/auth/OnboardingFlow";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useLogout } from "@/hooks/useLogout";
import { clearOnboardingDraft, loadOnboardingDraft } from "@/lib/onboarding/draft";
import { getOnboardingReturnPath } from "@/lib/onboarding/returnPath";
import type { OnboardingStep } from "@/lib/onboarding/steps";
import { ROUTES } from "@/lib/routes";
import type { SessionCustomer } from "@/types/auth";
import OnboardingSidePanel from "./OnboardingSidePanel";

/** These steps show card grids and need more room. */
const WIDE_STEPS: readonly OnboardingStep[] = [
  "gender",
  "activity",
  "health-priority",
  "allergies",
  "complete",
];

/**
 * Full-screen mandatory onboarding: a message panel next to the steps (steps
 * only on phones). `src/proxy.ts` keeps the user here until it is saved, so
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
    return <OnboardingScreen customer={session.customer} />;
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
              className="cursor-pointer rounded-[10px] border border-[#006B2E] px-4 py-2 text-[13.5px] font-bold text-[#006B2E] transition hover:bg-[#F2FBF5]"
            >
              Try again
            </button>
          </>
        ) : (
          <Loader2
            size={26}
            className="animate-spin text-[#006B2E]"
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
      getOnboardingReturnPath(new URLSearchParams(window.location.search))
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
    <main
      style={{ fontFamily: '"Red Hat Display", system-ui, sans-serif' }}
      className="grid h-dvh grid-cols-1 overflow-hidden bg-white lg:grid-cols-2"
    >
      <h1 className="sr-only">Set up your health profile</h1>
      <OnboardingSidePanel step={step} />

      <section className="flex h-dvh min-w-0 flex-col">
        <div className="flex h-14 shrink-0 items-center justify-between px-4 sm:h-16 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/factsscan-logo.png"
            alt="FactsScan"
            width={120}
            height={36}
            className="h-9 w-auto lg:invisible"
          />
          {action}
        </div>

        {/* Bounded height: each step scrolls inside it. */}
        <div
          className={`mx-auto flex min-h-0 w-full flex-1 flex-col pb-2 sm:justify-center sm:pb-10 ${
            WIDE_STEPS.includes(step) ? "max-w-[560px]" : "max-w-[480px]"
          }`}
        >
          {children}
        </div>
      </section>
    </main>
  );
}
