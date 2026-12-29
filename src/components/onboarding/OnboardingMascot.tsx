import Image from "next/image";

const MASCOTS = {
  /** Left panel of the login and onboarding pages (desktop). */
  panel: "/images/onboarding/mascot-panel.png",
  /** Age step, login on phones and the "male" gender card. */
  default: "/images/onboarding/mascot-default.png",
  female: "/images/onboarding/mascot-female.png",
  height: "/images/onboarding/mascot-height.png",
  weight: "/images/onboarding/mascot-weight.png",
} as const;

export type MascotVariant = keyof typeof MASCOTS;

interface OnboardingMascotProps {
  variant: MascotVariant;
  /** Largest width it is shown at, e.g. `"150px"`, to load a fitting file. */
  sizes: string;
  /** Sets the size. The artwork is square with a transparent margin. */
  className: string;
  /** Load even while hidden or off screen (the steps). */
  eager?: boolean;
}

/** Decorative lemon character used across the onboarding page. */
export default function OnboardingMascot({
  variant,
  sizes,
  className,
  eager = false,
}: OnboardingMascotProps) {
  return (
    <Image
      src={MASCOTS[variant]}
      alt=""
      width={1024}
      height={1024}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      className={`object-contain select-none ${className}`}
    />
  );
}
