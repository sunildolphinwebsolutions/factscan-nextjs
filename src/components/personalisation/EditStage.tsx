import type { ReactNode } from "react";
import OnboardingMascot, {
  type MascotVariant,
} from "@/components/onboarding/OnboardingMascot";

/** Dark green panel behind the mascot on the edit screens. */
export function EditStage({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex h-[clamp(230px,27vw,380px)] min-w-0 shrink-0 items-end justify-center overflow-hidden rounded-3xl bg-[#07341D] ${className}`}
    >
      {children}
    </div>
  );
}

/** Slightly larger than its stage: that hides the artwork's empty margin. */
export function EditStageMascot({
  variant,
  scale = 1,
}: {
  variant: MascotVariant;
  /** Grows from the shoes. */
  scale?: number;
}) {
  return (
    <span
      className="-mb-2.5 block h-[104%] w-auto max-w-none shrink-0 origin-[50%_92%] transition-transform duration-200 ease-out motion-reduce:transition-none"
      style={{ transform: `scale(${scale.toFixed(3)})` }}
    >
      <OnboardingMascot
        variant={variant}
        sizes="400px"
        eager
        className="h-full w-auto max-w-none"
      />
    </span>
  );
}
