import type { ReactNode } from "react";
import OnboardingMascot from "@/components/onboarding/OnboardingMascot";

export interface AuthSideMessage {
  title: string;
  text: string;
}

interface AuthSplitLayoutProps {
  /** Page title for screen readers; the visible heading belongs to each step. */
  heading: string;
  /** Message in the left panel (desktop only). */
  side: AuthSideMessage;
  /** Top bar action, e.g. "Back" or "Log out". */
  action?: ReactNode;
  /** `start` for going back, `end` for leaving. */
  actionPosition?: "start" | "end";
  /** More room, for steps with card grids. */
  isWide?: boolean;
  children: ReactNode;
}

/**
 * Full-screen layout shared by `/login` and `/onboarding`, so moving from one
 * to the other only changes the right side. Phones show just the step.
 */
export default function AuthSplitLayout({
  heading,
  side,
  action,
  actionPosition = "end",
  isWide = false,
  children,
}: AuthSplitLayoutProps) {
  const isActionFirst = actionPosition === "start";

  return (
    <main
      style={{ fontFamily: "var(--font-red-hat-display), system-ui, sans-serif" }}
      className="grid h-dvh grid-cols-1 overflow-hidden bg-white lg:grid-cols-2"
    >
      <h1 className="sr-only">{heading}</h1>
      <SidePanel {...side} />

      <section className="flex h-dvh min-w-0 flex-col">
        <div
          className={`flex h-14 shrink-0 items-center justify-between px-4 sm:h-16 sm:px-6 ${
            isActionFirst ? "flex-row-reverse" : ""
          }`}
        >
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
          className={`mx-auto flex min-h-0 w-full flex-1 flex-col pb-2 sm:justify-center sm:pb-10 [@media(max-height:720px)]:pb-2 ${
            isWide ? "max-w-[560px]" : "max-w-[480px]"
          }`}
        >
          {children}
        </div>
      </section>
    </main>
  );
}

function SidePanel({ title, text }: AuthSideMessage) {
  return (
    <aside className="relative hidden overflow-hidden bg-[#E9F8EE] lg:flex lg:flex-col lg:p-10 xl:p-14">
      <div
        aria-hidden="true"
        className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-[#D3F1DD]"
      />
      <div
        aria-hidden="true"
        className="absolute -right-40 -bottom-40 h-[460px] w-[460px] rounded-full bg-[#D3F1DD]"
      />

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/factsscan-logo.png"
        alt="FactsScan"
        width={187}
        height={56}
        className="relative h-14 w-auto self-start"
      />

      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center text-center">
        <OnboardingMascot
          variant="default"
          sizes="400px"
          eager
          className="h-auto max-h-[50dvh] w-full max-w-[400px]"
        />
        {/* Fixed height, so the mascot does not move between steps. */}
        <div className="mt-3 min-h-[150px] max-w-[420px]">
          <p className="text-balance text-[30px] leading-[1.15] font-extrabold tracking-tight text-[#0A3D20] xl:text-[36px]">
            {title}
          </p>
          <p className="mt-3 text-pretty text-[16px] leading-[1.5] font-medium text-[#2F5540] xl:text-[17px]">
            {text}
          </p>
        </div>
      </div>
    </aside>
  );
}
