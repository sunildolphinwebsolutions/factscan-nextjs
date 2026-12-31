"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Info } from "lucide-react";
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
import DetailsNav from "./DetailsNav";
import EditorSkeleton from "./EditorSkeleton";
import PersonalisationEditor from "./PersonalisationEditor";
import { Bone, SkeletonStatus } from "./Skeleton";

const EDIT_PARAM = "edit";

/** Uneven, like real values. */
const VALUE_BONE_WIDTHS = ["w-14", "w-16", "w-20", "w-24"];

/** A new history entry, so the browser's Back button returns to the list. */
function openField(key: EditFieldKey) {
  window.history.pushState(null, "", `?${EDIT_PARAM}=${key}`);
}

/** From one detail to another: Back still returns to the list. */
function switchField(key: EditFieldKey) {
  window.history.replaceState(null, "", `?${EDIT_PARAM}=${key}`);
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

  const nav = field && (
    <DetailsNav
      activeKey={field.key}
      summary={summary}
      allergies={onboarding.allergies}
      disabled={personalisation.isSaving}
      onSelect={switchField}
    />
  );
  const loading = field ? (
    <EditorSkeleton
      field={field}
      summary={summary}
      nav={nav}
      onClose={closeField}
    />
  ) : (
    <PersonalisationListSkeleton />
  );
  if (!enabled) return loading;

  if (!summary) {
    return personalisation.summaryError && !personalisation.isLoadingSummary ? (
      <PersonalisationError
        message={personalisation.summaryError}
        onRetry={() => void personalisation.retrySummary()}
      />
    ) : (
      loading
    );
  }

  if (!field) {
    return (
      <DetailsList
        summary={summary}
        allergies={onboarding.allergies}
        isLoadingAllergies={onboarding.isLoadingAllergies}
      />
    );
  }

  if (!onboarding.info) {
    return onboarding.infoError && !onboarding.isLoadingInfo ? (
      <PersonalisationError
        message={onboarding.infoError}
        onRetry={() => void onboarding.retryInfo()}
      />
    ) : (
      loading
    );
  }

  if (
    field.key === "allergens" &&
    !onboarding.allergies &&
    onboarding.isLoadingAllergies
  ) {
    return loading;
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
      nav={nav}
      onClose={closeField}
    />
  );
}

function DetailsList({
  summary,
  allergies,
  isLoadingAllergies,
}: {
  /** `null` while loading: placeholders are shown for the saved values. */
  summary: PersonalisationSummary | null;
  allergies: AllergyItem[] | null;
  isLoadingAllergies: boolean;
}) {
  return (
    <div className="mx-auto w-full max-w-[1248px] px-4 pt-6 pb-16 sm:px-6 sm:pt-9">
      <h1 className="text-[24px] leading-tight font-extrabold tracking-tight text-balance sm:text-[30px]">
        Edit Personalisation Details
      </h1>

      {!summary && (
        <>
          <SkeletonStatus />
          <div
            aria-hidden="true"
            className="mt-5 flex gap-3 rounded-2xl bg-fs-app-mint px-[18px] py-4"
          >
            <Bone className="h-[22px] w-[22px] shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <Bone className="my-[3px] h-4 w-24 rounded-md" />
              <Bone className="mt-2 h-3.5 w-full rounded-md sm:mb-1" />
              <Bone className="mt-[7px] mb-1 h-3.5 w-2/3 rounded-md sm:hidden" />
            </div>
          </div>
        </>
      )}

      {summary?.general_disclaimer && (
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

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {EDIT_FIELDS.map(({ key, label }, index) => (
          <li key={key} className="flex min-w-0">
            <button
              type="button"
              disabled={!summary}
              onClick={() => openField(key)}
              className="flex min-h-[92px] w-full min-w-0 items-center justify-between gap-3 rounded-2xl border-[1.5px] border-[#E3E9E5] bg-white px-[18px] py-4 text-left transition enabled:cursor-pointer enabled:hover:border-fs-app-green enabled:hover:bg-fs-app-mint focus-visible:ring-3 focus-visible:ring-fs-app-green/30 focus-visible:outline-none"
            >
              <span className="min-w-0">
                <span className="block text-[14px] leading-5 font-semibold text-[#5F6E65]">
                  {label}
                </span>
                {!summary ||
                (key === "allergens" && !allergies && isLoadingAllergies) ? (
                  <Bone
                    className={`mt-1 h-[23px] rounded-md ${VALUE_BONE_WIDTHS[index % VALUE_BONE_WIDTHS.length]}`}
                  />
                ) : (
                  <span className="mt-1 block text-[17px] leading-[23px] font-bold break-words">
                    {getFieldValue(key, summary, allergies)}
                  </span>
                )}
              </span>
              <ChevronRight
                size={18}
                strokeWidth={2.2}
                aria-hidden="true"
                className={`shrink-0 ${summary ? "text-[#007A37]" : "text-[#C3CEC7]"}`}
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The list with its real labels and placeholders for the saved values. */
export function PersonalisationListSkeleton() {
  return <DetailsList summary={null} allergies={null} isLoadingAllergies />;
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
