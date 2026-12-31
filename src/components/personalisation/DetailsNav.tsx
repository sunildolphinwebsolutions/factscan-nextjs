import {
  EDIT_FIELDS,
  getFieldValue,
  type EditFieldKey,
} from "@/lib/onboarding/editFields";
import type { AllergyItem, PersonalisationSummary } from "@/types/onboarding";
import { Bone } from "./Skeleton";

interface DetailsNavProps {
  activeKey: EditFieldKey;
  /** `null` while loading. */
  summary: PersonalisationSummary | null;
  allergies: AllergyItem[] | null;
  /** While saving: the answer must not close another screen. */
  disabled?: boolean;
  onSelect: (key: EditFieldKey) => void;
}

/** All details next to the open one, on wide screens only. */
export default function DetailsNav({
  activeKey,
  summary,
  allergies,
  disabled = false,
  onSelect,
}: DetailsNavProps) {
  return (
    <nav
      aria-label="Personalisation details"
      className="hidden w-[272px] shrink-0 lg:block"
    >
      <p className="mb-3 px-3.5 text-[17px] leading-6 font-extrabold tracking-[-0.02em]">
        Personalisation details
      </p>
      <ul className="flex flex-col gap-1">
        {EDIT_FIELDS.map(({ key, label }) => {
          const isActive = key === activeKey;
          return (
            <li key={key}>
              <button
                type="button"
                aria-current={isActive ? "page" : undefined}
                disabled={disabled}
                onClick={() => !isActive && onSelect(key)}
                className={`min-h-[60px] w-full rounded-[14px] px-3.5 py-[9px] text-left transition enabled:cursor-pointer focus-visible:ring-3 focus-visible:ring-fs-app-green/40 focus-visible:outline-none ${
                  isActive ? "bg-[#DDF1E5]" : "enabled:hover:bg-[#F1F7F3]"
                }`}
              >
                <span
                  className={`block text-[15px] leading-5 font-bold ${isActive ? "text-[#007A37]" : ""}`}
                >
                  {label}
                </span>
                {summary ? (
                  <span className="mt-px block truncate text-[13.5px] leading-[19px] font-medium text-[#55695D]">
                    {getFieldValue(key, summary, allergies)}
                  </span>
                ) : (
                  <Bone className="mt-1 h-3 w-20 rounded-md" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
