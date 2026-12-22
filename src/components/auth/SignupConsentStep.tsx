"use client";

import React from "react";

export type ConsentId =
  | "personal-data"
  | "health-data"
  | "analytics"
  | "permissions";

interface ConsentItemConfig {
  id: ConsentId;
  title: string;
  description: string;
  items: string[];
}

export const SIGNUP_CONSENT_ITEMS: ConsentItemConfig[] = [
  {
    id: "personal-data",
    title: "Personal Data Consent",
    description:
      "This consent is required for account creation, login, profile management, and account security.",
    items: [
      "Name",
      "Mobile Number",
      "Email Address",
      "Profile Image",
      "Device ID",
    ],
  },
  {
    id: "health-data",
    title: "Health Data Consent",
    description:
      "This consent is required to provide personalized health insights, nutrition analysis, and product recommendations.",
    items: [
      "Age",
      "Gender",
      "Height",
      "Weight",
      "Activity Level",
      "Health Conditions",
      "Health Goals",
    ],
  },
  {
    id: "analytics",
    title: "Analytics & Third-Party Services Consent",
    description:
      "This consent is required to improve app performance, analytics, communication, and service reliability.",
    items: ["Google Analytics", "Firebase", "SMS Providers"],
  },
  {
    id: "permissions",
    title: "Application Permissions Consent",
    description:
      "This consent is required to enable app features and improve user experience.",
    items: ["Camera", "Notifications", "Location", "Gallery/Photos"],
  },
];

function ConsentIcon({ id }: { id: ConsentId }) {
  switch (id) {
    case "personal-data":
      return (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case "health-data":
      return (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      );
    case "analytics":
      return (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>
      );
    case "permissions":
      return (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
  }
}

interface SignupConsentStepProps {
  expandedIds: Partial<Record<ConsentId, boolean>>;
  onToggleExpand: (id: ConsentId) => void;
  agreedToConsents: boolean;
  onChangeAgreedToConsents: (checked: boolean) => void;
  confirmedAge: boolean;
  onChangeConfirmedAge: (checked: boolean) => void;
  onCancel: () => void;
  onContinue: () => void;
}

export default function SignupConsentStep({
  expandedIds,
  onToggleExpand,
  agreedToConsents,
  onChangeAgreedToConsents,
  confirmedAge,
  onChangeConfirmedAge,
  onCancel,
  onContinue,
}: SignupConsentStepProps) {
  const canContinue = agreedToConsents && confirmedAge;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canContinue) return;
    onContinue();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex min-h-0 flex-1 flex-col overscroll-contain [@media(max-height:600px)]:overflow-y-auto"
    >
      {/* Header */}
      <div className="relative shrink-0 px-4 pt-5 pb-3 text-center min-[400px]:px-6 sm:px-7 sm:pt-7 sm:pb-4 [@media(max-height:560px)]:pt-4 [@media(max-height:560px)]:pb-2">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close consent dialog"
          className="absolute top-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#4B5563] transition hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none sm:top-4 sm:right-4"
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
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <h2 className="pr-8 pl-8 text-[20px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[24px] sm:text-[26px]">
          Consent Required
        </h2>
        <p className="mt-1.5 text-[12.5px] leading-[1.4] text-[#374151] min-[400px]:text-[13.5px] sm:text-[14.5px]">
          Please review and accept all consents to continue.
        </p>
      </div>

      {/* Scrollable Accordions */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-2 min-[400px]:px-6 sm:px-7 [scrollbar-gutter:stable] [@media(max-height:600px)]:flex-none [@media(max-height:600px)]:overflow-visible">
        <div className="flex flex-col gap-2.5 sm:gap-3">
          {SIGNUP_CONSENT_ITEMS.map((item) => {
            const isExpanded = Boolean(expandedIds[item.id]);
            const panelId = `consent-panel-${item.id}`;
            const triggerId = `consent-trigger-${item.id}`;

            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-[14px] bg-[#F7F9F8] transition-colors sm:rounded-[16px]"
              >
                <button
                  id={triggerId}
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  onClick={() => onToggleExpand(item.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-2.5 px-3 py-2.5 text-left transition hover:bg-[#F1F5F3] focus-visible:ring-2 focus-visible:ring-[#006B2E]/40 focus-visible:outline-none focus-visible:ring-inset min-[400px]:gap-3 min-[400px]:px-3.5 min-[400px]:py-3 sm:px-4"
                >
                  <span className="flex min-w-0 items-center gap-2.5 min-[400px]:gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border border-[#E5EAE7] bg-white text-[#111827] min-[400px]:h-9 min-[400px]:w-9 min-[400px]:rounded-[10px]">
                      <ConsentIcon id={item.id} />
                    </span>
                    <span className="text-[13px] leading-snug font-bold text-[#111827] min-[400px]:text-[14px] sm:text-[15px]">
                      {item.title}
                    </span>
                  </span>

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
                    className={`shrink-0 text-[#111827] transition-transform duration-200 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {isExpanded && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className="border-t border-[#EBF0ED] px-3 pt-2.5 pb-3.5 min-[400px]:pl-[58px] min-[400px]:pr-4 sm:pl-[64px] sm:pb-4"
                  >
                    <p className="text-[12px] leading-[1.5] text-[#374151] min-[400px]:text-[13px] sm:text-[13.5px]">
                      {item.description}
                    </p>
                    <ul className="mt-2.5 space-y-1 pl-2 text-[12px] leading-[1.45] font-medium text-[#111827] min-[400px]:text-[13px] sm:mt-3 sm:space-y-1.5 sm:text-[13.5px]">
                      {item.items.map((entry) => (
                        <li key={entry}>{entry}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer: Checkboxes + Actions */}
      <div className="shrink-0 border-t border-[#F0F4F1] bg-white px-4 pt-3 pb-4 min-[400px]:px-6 min-[400px]:pt-3.5 min-[400px]:pb-5 sm:px-7 sm:pt-4 sm:pb-6">
        <div className="space-y-2.5">
          <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-[1.4] font-semibold text-[#111827] min-[400px]:text-[13.5px] sm:text-[14px]">
            <input
              type="checkbox"
              checked={agreedToConsents}
              onChange={(e) => onChangeAgreedToConsents(e.target.checked)}
              className="mt-[2px] h-4 w-4 shrink-0 cursor-pointer rounded-[4px] border-[#CBD5D0] accent-[#006B2E] focus-visible:ring-2 focus-visible:ring-[#006B2E]/40 min-[400px]:h-[17px] min-[400px]:w-[17px]"
            />
            <span>I agree to all the above consents and data usage policies.</span>
          </label>

          <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-[1.4] font-semibold text-[#111827] min-[400px]:text-[13.5px] sm:text-[14px]">
            <input
              type="checkbox"
              checked={confirmedAge}
              onChange={(e) => onChangeConfirmedAge(e.target.checked)}
              className="mt-[2px] h-4 w-4 shrink-0 cursor-pointer rounded-[4px] border-[#CBD5D0] accent-[#006B2E] focus-visible:ring-2 focus-visible:ring-[#006B2E]/40 min-[400px]:h-[17px] min-[400px]:w-[17px]"
            />
            <span>
              I confirm that I meet the minimum age requirement of 18 years.
            </span>
          </label>
        </div>

        <p className="mt-2.5 text-center text-[11px] font-medium text-[#4B5563] min-[400px]:mt-3 min-[400px]:text-[12px]">
          All consents are required before you can continue.
        </p>

        <div className="mt-3 flex items-center gap-2.5 min-[400px]:mt-3.5 min-[400px]:gap-3 sm:mt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex h-[42px] flex-1 cursor-pointer items-center justify-center rounded-[12px] border border-[#DDE5DF] bg-white text-[13.5px] font-bold text-[#111827] transition hover:border-[#C5D2C9] hover:bg-[#F7FAF8] min-[400px]:h-[46px] min-[400px]:rounded-[13px] min-[400px]:text-[14.5px] sm:h-[48px] sm:rounded-[14px] sm:text-[15px]"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!canContinue}
            className={`flex h-[42px] flex-1 items-center justify-center rounded-[12px] text-[13.5px] font-bold transition min-[400px]:h-[46px] min-[400px]:rounded-[13px] min-[400px]:text-[14.5px] sm:h-[48px] sm:rounded-[14px] sm:text-[15px] ${
              canContinue
                ? "cursor-pointer bg-[#006B2E] text-white shadow-[0_4px_12px_rgba(0,107,46,0.18)] hover:bg-[#005825]"
                : "cursor-not-allowed bg-[#E5EBE7] text-[#7D9186]"
            }`}
          >
            Continue
          </button>
        </div>
      </div>
    </form>
  );
}
