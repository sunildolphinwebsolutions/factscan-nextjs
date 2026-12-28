"use client";

import React from "react";
import {
  ChartLine,
  ChevronDown,
  CircleCheck,
  ClipboardCheck,
  FileCheck,
  HeartPulse,
  Info,
  Loader2,
  Shield,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import type { ConsentChecks } from "@/lib/auth/consent";
import type { ConsentSettings } from "@/types/auth";

/** Backend icon names → lucide icons. Unknown names fall back to `Info`. */
const CONSENT_ICONS: Record<string, LucideIcon> = {
  consent: ClipboardCheck,
  user: User,
  health: HeartPulse,
  analytics: ChartLine,
  shield: Shield,
  "check-circle": CircleCheck,
  "document-check": FileCheck,
};

function ConsentIcon({ name, size = 17 }: { name: string; size?: number }) {
  const Icon = CONSENT_ICONS[name] ?? Info;
  return <Icon size={size} strokeWidth={1.9} aria-hidden="true" />;
}

interface SignupConsentStepProps {
  settings: ConsentSettings;
  /** Key of the one open consent item (accordion), or `null` when all are closed. */
  expandedKey: string | null;
  onToggleExpand: (key: string) => void;
  checks: ConsentChecks;
  onChangeCheck: (key: string, checked: boolean) => void;
  /** All required checkboxes ticked. */
  canContinue: boolean;
  isSubmitting: boolean;
  onCancel: () => void;
  onClose: () => void;
  onContinue: () => void;
}

export default function SignupConsentStep({
  settings,
  expandedKey,
  onToggleExpand,
  checks,
  onChangeCheck,
  canContinue,
  isSubmitting,
  onCancel,
  onClose,
  onContinue,
}: SignupConsentStepProps) {
  const isContinueEnabled = canContinue && !isSubmitting;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isContinueEnabled) return;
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
          onClick={onClose}
          aria-label="Close consent dialog"
          className="absolute top-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#4B5563] transition hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#006B2E]/35 focus-visible:outline-none sm:top-4 sm:right-4"
        >
          <X size={17} strokeWidth={2.2} aria-hidden="true" />
        </button>

        {settings.mainIcon && (
          <span className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#ECFDF5] text-[#006B2E] sm:mb-2.5 sm:h-11 sm:w-11 [@media(max-height:560px)]:hidden">
            <ConsentIcon name={settings.mainIcon} size={20} />
          </span>
        )}
        <h2 className="pr-8 pl-8 text-[20px] leading-[1.2] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[24px] sm:text-[26px]">
          {settings.mainTitle}
        </h2>
        {settings.mainSubtitle && (
          <p className="mt-1.5 text-[12.5px] leading-[1.4] text-[#374151] min-[400px]:text-[13.5px] sm:text-[14.5px]">
            {settings.mainSubtitle}
          </p>
        )}
      </div>

      {/* Scrollable Accordions */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-2 min-[400px]:px-6 sm:px-7 [scrollbar-gutter:stable] [@media(max-height:600px)]:flex-none [@media(max-height:600px)]:overflow-visible">
        <div className="flex flex-col gap-2.5 sm:gap-3">
          {settings.consents.map((item) => {
            const isExpanded = expandedKey === item.key;
            const panelId = `consent-panel-${item.key}`;
            const triggerId = `consent-trigger-${item.key}`;

            return (
              <div
                key={item.key}
                className="overflow-hidden rounded-[14px] bg-[#F7F9F8] transition-colors sm:rounded-[16px]"
              >
                <button
                  id={triggerId}
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  onClick={() => onToggleExpand(item.key)}
                  className="flex w-full cursor-pointer items-center justify-between gap-2.5 px-3 py-2.5 text-left transition hover:bg-[#F1F5F3] focus-visible:ring-2 focus-visible:ring-[#006B2E]/40 focus-visible:outline-none focus-visible:ring-inset min-[400px]:gap-3 min-[400px]:px-3.5 min-[400px]:py-3 sm:px-4"
                >
                  <span className="flex min-w-0 items-center gap-2.5 min-[400px]:gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border border-[#E5EAE7] bg-white text-[#111827] min-[400px]:h-9 min-[400px]:w-9 min-[400px]:rounded-[10px]">
                      <ConsentIcon name={item.icon} />
                    </span>
                    <span className="text-[13px] leading-snug font-bold text-[#111827] min-[400px]:text-[14px] sm:text-[15px]">
                      {item.title}
                    </span>
                  </span>

                  <ChevronDown
                    size={17}
                    strokeWidth={2.2}
                    aria-hidden="true"
                    className={`shrink-0 text-[#111827] transition-transform duration-300 ease-in-out motion-reduce:transition-none ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Always rendered so the height can animate (grid rows 0fr <-> 1fr);
                    `inert` keeps the closed panel out of tab order and screen readers. */}
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  inert={!isExpanded}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none ${
                    isExpanded
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="border-t border-[#EBF0ED] px-3 pt-2.5 pb-3.5 min-[400px]:pl-[58px] min-[400px]:pr-4 sm:pl-[64px] sm:pb-4">
                      {item.subtitle && (
                        <p className="text-[12px] leading-[1.5] text-[#374151] min-[400px]:text-[13px] sm:text-[13.5px]">
                          {item.subtitle}
                        </p>
                      )}
                      {item.dataIncludes.length > 0 && (
                        <ul className="mt-2.5 space-y-1 pl-2 text-[12px] leading-[1.45] font-medium text-[#111827] min-[400px]:text-[13px] sm:mt-3 sm:space-y-1.5 sm:text-[13.5px]">
                          {item.dataIncludes.map((entry) => (
                            <li key={entry}>{entry}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer: Checkboxes + Actions */}
      <div className="shrink-0 border-t border-[#F0F4F1] bg-white px-4 pt-3 pb-4 min-[400px]:px-6 min-[400px]:pt-3.5 min-[400px]:pb-5 sm:px-7 sm:pt-4 sm:pb-6">
        <div className="space-y-2.5">
          {settings.additionalConsents.map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-[1.4] font-semibold text-[#111827] min-[400px]:text-[13.5px] sm:text-[14px]"
            >
              <input
                type="checkbox"
                name={item.key}
                checked={checks[item.key] === true}
                disabled={isSubmitting}
                required={item.required}
                onChange={(e) => onChangeCheck(item.key, e.target.checked)}
                className="mt-[2px] h-4 w-4 shrink-0 cursor-pointer rounded-[4px] border-[#CBD5D0] accent-[#006B2E] focus-visible:ring-2 focus-visible:ring-[#006B2E]/40 disabled:cursor-not-allowed min-[400px]:h-[17px] min-[400px]:w-[17px]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2.5 min-[400px]:mt-3.5 min-[400px]:gap-3 sm:mt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex h-[42px] flex-1 cursor-pointer items-center justify-center rounded-[12px] border border-[#DDE5DF] bg-white text-[13.5px] font-bold text-[#111827] transition hover:border-[#C5D2C9] hover:bg-[#F7FAF8] min-[400px]:h-[46px] min-[400px]:rounded-[13px] min-[400px]:text-[14.5px] sm:h-[48px] sm:rounded-[14px] sm:text-[15px]"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!isContinueEnabled}
            aria-busy={isSubmitting}
            className={`flex h-[42px] flex-1 items-center justify-center gap-2 rounded-[12px] text-[13.5px] font-bold transition min-[400px]:h-[46px] min-[400px]:rounded-[13px] min-[400px]:text-[14.5px] sm:h-[48px] sm:rounded-[14px] sm:text-[15px] ${
              isContinueEnabled
                ? "cursor-pointer bg-[#006B2E] text-white shadow-[0_4px_12px_rgba(0,107,46,0.18)] hover:bg-[#005825]"
                : "cursor-not-allowed bg-[#E5EBE7] text-[#7D9186]"
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                <span>Sending OTP…</span>
              </>
            ) : (
              "Continue"
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
