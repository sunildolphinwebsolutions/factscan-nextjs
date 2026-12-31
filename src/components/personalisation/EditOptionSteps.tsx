"use client";

import type { FormEvent, ReactNode } from "react";
import { Check, Info, Loader2, X } from "lucide-react";
import OnboardingStepShell from "@/components/auth/OnboardingStepShell";
import RemoteIcon from "@/components/auth/RemoteIcon";
import OnboardingMascot, {
  type MascotVariant,
} from "@/components/onboarding/OnboardingMascot";
import type { HealthSelection } from "@/lib/onboarding/selection";
import type {
  ActivityStepInfo,
  AllergyItem,
  DietStepInfo,
  GenderStepInfo,
  HealthOptionInfo,
  HealthStepInfo,
} from "@/types/onboarding";

const FOCUS_RING =
  "focus-visible:ring-3 focus-visible:ring-fs-app-green/40 focus-visible:outline-none";

function Tick({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFC800] text-[#07341D] ${className}`}
    >
      <Check size={15} strokeWidth={3.2} />
    </span>
  );
}

/** Icon from the backend. The white tile keeps it visible when selected. */
function OptionIcon({ src }: { src: string | null }) {
  return (
    <RemoteIcon
      src={src}
      className="h-11 w-11 shrink-0 rounded-xl bg-white object-contain select-none"
    />
  );
}

interface OptionTileProps {
  label: string;
  description?: string;
  icon: string | null;
  isSelected: boolean;
  /** One of several (radio), or any number of them (toggle). */
  type: "radio" | "toggle";
  disabled?: boolean;
  title?: string;
  /** Icon above the label on phones, for two tiles per row. */
  isStackedOnPhone?: boolean;
  className: string;
  onClick: () => void;
}

function OptionTile({
  label,
  description,
  icon,
  isSelected,
  type,
  disabled,
  title,
  isStackedOnPhone = false,
  className,
  onClick,
}: OptionTileProps) {
  return (
    <button
      type="button"
      role={type === "radio" ? "radio" : undefined}
      aria-checked={type === "radio" ? isSelected : undefined}
      aria-pressed={type === "toggle" ? isSelected : undefined}
      disabled={disabled}
      title={title}
      onClick={onClick}
      className={`relative flex min-w-0 cursor-pointer items-center gap-3 rounded-[18px] px-3.5 py-3 text-left transition disabled:cursor-not-allowed ${FOCUS_RING} ${
        isStackedOnPhone
          ? "max-sm:flex-col max-sm:justify-center max-sm:gap-2 max-sm:text-center"
          : ""
      } ${
        isSelected
          ? "bg-[#07341D] text-white"
          : "bg-white text-[#14261B] hover:bg-[#DDF1E5]"
      } ${className}`}
    >
      <OptionIcon src={icon} />
      <span
        className={`min-w-0 flex-1 ${isStackedOnPhone ? "max-sm:w-full max-sm:flex-none" : ""}`}
      >
        <span className="block text-[16px] leading-[21px] font-bold break-words">
          {label}
        </span>
        {description && (
          <span
            className={`mt-0.5 block text-[14px] leading-[19px] font-medium ${
              isSelected ? "text-[#CFE3D7]" : "text-[#55695D]"
            }`}
          >
            {description}
          </span>
        )}
      </span>
      {isSelected && (
        <Tick
          className={
            isStackedOnPhone
              ? "max-sm:absolute max-sm:top-2.5 max-sm:right-2.5"
              : ""
          }
        />
      )}
    </button>
  );
}

function submitIf(canSave: boolean, onSave: () => void) {
  return (e: FormEvent) => {
    e.preventDefault();
    if (canSave) onSave();
  };
}

/** Local artwork per gender key (the API sends no images for gender). */
const GENDER_MASCOTS: Partial<Record<string, MascotVariant>> = {
  male: "default",
  female: "female",
};

export function EditGenderStep({
  info,
  gender,
  onChange,
  onSave,
}: {
  info: GenderStepInfo;
  gender: string | null;
  onChange: (key: string) => void;
  onSave: () => void;
}) {
  const canSave = gender !== null;
  return (
    <OnboardingStepShell
      onSubmit={submitIf(canSave, onSave)}
      canSubmit={canSave}
    >
      <div
        role="radiogroup"
        aria-label="Select your gender"
        className="flex gap-3 lg:gap-[22px]"
      >
        {info.options.map((option) => {
          const isSelected = gender === option.key;
          const mascot = GENDER_MASCOTS[option.key];
          return (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(option.key)}
              className={`flex h-[clamp(270px,28vw,400px)] min-w-0 flex-1 cursor-pointer flex-col items-center overflow-hidden rounded-3xl px-2 pt-5 transition ${FOCUS_RING} ${
                isSelected
                  ? "bg-[#07341D] text-white"
                  : "bg-white text-[#14261B] hover:bg-[#DDF1E5]"
              }`}
            >
              <span className="flex min-h-[26px] items-center gap-[9px] text-[20px] font-extrabold">
                {option.label}
                {isSelected && <Tick />}
              </span>
              {mascot && (
                <span className="relative min-h-0 w-full flex-1">
                  <OnboardingMascot
                    variant={mascot}
                    sizes="(min-width: 640px) 360px, 170px"
                    eager
                    className="absolute inset-0 h-full w-full"
                  />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </OnboardingStepShell>
  );
}

export function EditActivityStep({
  info,
  activityLevelId,
  onChange,
  onSave,
}: {
  info: ActivityStepInfo;
  activityLevelId: number | null;
  onChange: (id: number) => void;
  onSave: () => void;
}) {
  const canSave = activityLevelId !== null;
  return (
    <OnboardingStepShell
      onSubmit={submitIf(canSave, onSave)}
      canSubmit={canSave}
    >
      <div
        role="radiogroup"
        aria-label="Select your activity level"
        className="grid gap-3 sm:grid-cols-2"
      >
        {info.options.map((option) => (
          <OptionTile
            key={option.id}
            type="radio"
            label={option.label}
            description={option.labelinfo}
            icon={option.image}
            isSelected={activityLevelId === option.id}
            onClick={() => onChange(option.id)}
            className="min-h-[104px]"
          />
        ))}
      </div>
    </OnboardingStepShell>
  );
}

export function EditDietStep({
  info,
  diet,
  onChange,
  onSave,
}: {
  info: DietStepInfo;
  diet: string | null;
  onChange: (key: string) => void;
  onSave: () => void;
}) {
  const canSave = diet !== null;
  return (
    <OnboardingStepShell
      onSubmit={submitIf(canSave, onSave)}
      canSubmit={canSave}
    >
      <div
        role="radiogroup"
        aria-label="Select your diet preference"
        className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-3"
      >
        {info.options.map((option) => (
          <OptionTile
            key={option.key}
            type="radio"
            label={option.label}
            icon={option.image}
            isSelected={diet === option.key}
            onClick={() => onChange(option.key)}
            className="min-h-[92px]"
          />
        ))}
      </div>
    </OnboardingStepShell>
  );
}

type HealthGroup = "condition" | "goal";

export function EditHealthPriorityStep({
  conditions,
  goals,
  footnote,
  selection,
  onToggle,
  onSave,
}: {
  conditions: HealthStepInfo;
  goals: HealthStepInfo;
  /** e.g. "More health options will be added…". */
  footnote: string;
  selection: HealthSelection;
  onToggle: (group: HealthGroup, option: HealthOptionInfo) => void;
  onSave: () => void;
}) {
  const renderGroup = (
    title: string,
    group: HealthGroup,
    options: HealthOptionInfo[],
    selectedKey: string | null
  ): ReactNode => (
    <div>
      <h2 className="mb-3 text-[18px] leading-6 font-extrabold tracking-[-0.02em]">
        {title}
      </h2>
      <div
        role="group"
        aria-label={title}
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
      >
        {options.map((option) => (
          <OptionTile
            key={option.key}
            type="toggle"
            label={option.label}
            icon={option.image}
            isSelected={selectedKey === option.key}
            onClick={() => onToggle(group, option)}
            className="min-h-16"
          />
        ))}
      </div>
    </div>
  );

  return (
    <OnboardingStepShell onSubmit={submitIf(true, onSave)}>
      <div className="flex flex-col gap-6">
        {renderGroup(
          "Health Conditions",
          "condition",
          conditions.options,
          selection.conditionKey
        )}
        {renderGroup("Health Goals", "goal", goals.options, selection.goalKey)}
        {footnote && (
          <p className="flex items-center gap-2.5 text-[14px] leading-snug font-medium text-[#4B5A51]">
            <Info
              size={18}
              strokeWidth={1.9}
              aria-hidden="true"
              className="shrink-0 text-[#007A37]"
            />
            {footnote}
          </p>
        )}
      </div>
    </OnboardingStepShell>
  );
}

export function EditAllergensStep({
  allergies,
  selectedIds,
  onToggle,
  customNames,
  onRemoveCustomName,
  onOpenCustomAllergies,
  isSaving,
  onSave,
}: {
  allergies: {
    /** `null` while the list is loading or failed to load. */
    items: AllergyItem[] | null;
    isLoading: boolean;
    error: string | null;
    retry: () => void;
  };
  selectedIds: number[];
  onToggle: (id: number) => void;
  /** Allergies the user typed in. */
  customNames: string[];
  onRemoveCustomName: (name: string) => void;
  onOpenCustomAllergies: () => void;
  isSaving: boolean;
  onSave: () => void;
}) {
  const canSave = allergies.items !== null && !isSaving;
  return (
    <OnboardingStepShell
      onSubmit={submitIf(canSave, onSave)}
      canSubmit={canSave}
    >
      {allergies.items === null ? (
        <div className="flex min-h-[180px] flex-col items-center justify-center gap-3 text-center">
          {allergies.isLoading || !allergies.error ? (
            <>
              <Loader2
                size={24}
                className="animate-spin text-[#007A37]"
                aria-hidden="true"
              />
              <p className="text-[14px] font-semibold">Loading allergies…</p>
            </>
          ) : (
            <>
              <p role="alert" className="text-[14px] font-semibold text-[#B91C1C]">
                {allergies.error}
              </p>
              <button
                type="button"
                onClick={allergies.retry}
                className={`min-h-11 cursor-pointer rounded-xl bg-white px-5 text-[14px] font-bold text-[#007A37] transition hover:bg-[#DDF1E5] ${FOCUS_RING}`}
              >
                Try again
              </button>
            </>
          )}
        </div>
      ) : (
        <div
          role="group"
          aria-label="Select food allergies"
          className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]"
        >
          {allergies.items.map((item) => (
            <OptionTile
              key={item.id}
              type="toggle"
              label={item.name}
              icon={item.icon}
              isSelected={selectedIds.includes(item.id)}
              disabled={isSaving}
              title={item.detail ?? undefined}
              onClick={() => onToggle(item.id)}
              isStackedOnPhone
              className="min-h-[110px] sm:min-h-[72px]"
            />
          ))}

          {customNames.map((name) => (
            <div
              key={`custom-${name}`}
              className="relative flex min-h-[110px] min-w-0 items-center rounded-[18px] bg-[#07341D] py-3 pr-12 pl-3.5 text-[16px] leading-[21px] font-bold text-white sm:min-h-[72px]"
            >
              <span className="min-w-0 break-words">{name}</span>
              <button
                type="button"
                onClick={() => onRemoveCustomName(name)}
                disabled={isSaving}
                aria-label={`Remove ${name}`}
                className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white transition hover:bg-white/15 focus-visible:ring-3 focus-visible:ring-[#FFC800] focus-visible:outline-none disabled:cursor-not-allowed"
              >
                <X size={18} strokeWidth={2.6} aria-hidden="true" />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={onOpenCustomAllergies}
            disabled={isSaving}
            className={`flex min-h-[110px] cursor-pointer items-center justify-center rounded-[18px] bg-white px-3.5 text-[16px] font-bold transition hover:bg-[#DDF1E5] disabled:cursor-not-allowed sm:min-h-[72px] sm:justify-start ${FOCUS_RING}`}
          >
            + Other
          </button>
        </div>
      )}
    </OnboardingStepShell>
  );
}
