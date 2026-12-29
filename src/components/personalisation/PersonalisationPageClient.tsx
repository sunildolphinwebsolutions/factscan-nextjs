"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Info, Loader2 } from "lucide-react";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useOnboarding } from "@/hooks/useOnboarding";
import { usePersonalisation } from "@/hooks/usePersonalisation";
import {
  EDIT_FIELDS,
  getFieldValue,
  type EditFieldKey,
} from "@/lib/onboarding/editFields";
import { ROUTES } from "@/lib/routes";
import type { AllergyItem, PersonalisationSummary } from "@/types/onboarding";
import PersonalisationEditor from "./PersonalisationEditor";

const EDIT_PARAM = "edit";

/** A new history entry, so the browser's Back button returns to the list. */
function openField(key: EditFieldKey) {
  window.history.pushState(null, "", `?${EDIT_PARAM}=${key}`);
}

function closeField() {
  window.history.replaceState(null, "", ROUTES.personalisation);
}

/**
 * "Edit Personalisation Details": the saved answers from onboarding as a list.
 * Each one opens its onboarding step with the saved value and is saved alone.
 */
export default function PersonalisationPageClient() {
  const router = useRouter();
  const session = useAuthSession();
  const isLoggedOut = session.isLoaded && !session.isAuthenticated;
  const enabled = session.isAuthenticated && session.onboardingCompleted;

  const onboarding = useOnboarding({ enabled, freshAllergies: true });
  const personalisation = usePersonalisation({ enabled });
  const { summary } = personalisation;

  const editParam = useSearchParams().get(EDIT_PARAM);
  const field = EDIT_FIELDS.find((item) => item.key === editParam) ?? null;

  // Logged out here or in another tab, or the token expired.
  useEffect(() => {
    if (isLoggedOut) router.replace(ROUTES.home);
  }, [isLoggedOut, router]);

  if (session.isError && !session.isLoaded) {
    return (
      <PersonalisationError
        message="We couldn't load your account. Please try again."
        onRetry={() => void session.retry()}
      />
    );
  }
  if (!enabled) return <PersonalisationLoading />;

  if (!summary) {
    return personalisation.summaryError && !personalisation.isLoadingSummary ? (
      <PersonalisationError
        message={personalisation.summaryError}
        onRetry={() => void personalisation.retrySummary()}
      />
    ) : (
      <PersonalisationLoading />
    );
  }

  if (!field) {
    return <DetailsList summary={summary} allergies={onboarding.allergies} />;
  }

  if (!onboarding.info) {
    return onboarding.infoError && !onboarding.isLoadingInfo ? (
      <PersonalisationError
        message={onboarding.infoError}
        onRetry={() => void onboarding.retryInfo()}
      />
    ) : (
      <PersonalisationLoading />
    );
  }

  return (
    <PersonalisationEditor
      key={field.key}
      field={field}
      info={onboarding.info}
      summary={summary}
      allergies={{
        items: onboarding.allergies,
        isLoading: onboarding.isLoadingAllergies,
        error: onboarding.allergiesError,
        retry: () => void onboarding.retryAllergies(),
      }}
      personalisation={personalisation}
      onClose={closeField}
    />
  );
}

function DetailsList({
  summary,
  allergies,
}: {
  summary: PersonalisationSummary;
  allergies: AllergyItem[] | null;
}) {
  return (
    <div className="mx-auto w-full max-w-[880px] px-5 pt-7 pb-16 sm:pt-9">
      <h1 className="text-[24px] leading-tight font-extrabold tracking-tight text-balance sm:text-[30px]">
        Edit Personalisation Details
      </h1>

      {summary.general_disclaimer && (
        <div className="mt-5 flex gap-3 rounded-2xl bg-fs-app-mint px-[18px] py-4">
          <Info
            size={22}
            strokeWidth={1.9}
            aria-hidden="true"
            className="shrink-0 text-[#007A37]"
          />
          <div>
            <h2 className="text-[15px] leading-[22px] font-bold text-[#007A37]">
              Disclaimer
            </h2>
            <p className="mt-0.5 text-[14px] leading-normal font-medium text-[#4B5A51]">
              {summary.general_disclaimer}
            </p>
          </div>
        </div>
      )}

      <ul className="mt-6 grid gap-3.5 md:grid-cols-2">
        {EDIT_FIELDS.map(({ key, label }) => (
          <li key={key} className="min-w-0">
            <button
              type="button"
              onClick={() => openField(key)}
              className="flex min-h-[68px] w-full cursor-pointer items-center justify-between gap-4 rounded-[14px] border-[1.5px] border-[#E3E9E5] bg-white px-5 text-left transition hover:border-fs-app-green hover:bg-fs-app-mint focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none sm:min-h-[76px]"
            >
              <span className="shrink-0 text-[15px] font-bold">{label}</span>
              <span className="flex min-w-0 items-center gap-3">
                <span className="truncate text-[14.5px] font-medium text-[#5F6E65]">
                  {getFieldValue(key, summary, allergies)}
                </span>
                <ChevronRight size={18} aria-hidden="true" className="shrink-0" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PersonalisationLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2
        size={28}
        className="animate-spin text-fs-app-green"
        aria-label="Loading"
      />
    </div>
  );
}

function PersonalisationError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
      <p role="alert" className="text-[14px] font-semibold text-[#B91C1C]">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="cursor-pointer rounded-[10px] border border-fs-app-green px-4 py-2 text-[13.5px] font-bold text-[#007A37] transition hover:bg-fs-app-mint"
      >
        Try again
      </button>
    </div>
  );
}
