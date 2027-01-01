import type { ReactNode } from "react";
import OnboardingMascot from "@/components/onboarding/OnboardingMascot";
import GradeStrip from "./GradeStrip";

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
  /** Centers the step vertically on phones too, not only from `sm` up. */
  isCentered?: boolean;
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
  isCentered = false,
  children,
}: AuthSplitLayoutProps) {
  const isActionFirst = actionPosition === "start";

  return (
    <main
      style={{ fontFamily: "var(--font-red-hat-display), system-ui, sans-serif" }}
      className="grid h-dvh grid-cols-1 grid-rows-[minmax(0,1fr)] overflow-hidden bg-white text-[#0B2315] lg:grid-cols-2 lg:gap-4 lg:p-4"
    >
      <h1 className="sr-only">{heading}</h1>
      <SidePanel {...side} />

      <section className="flex min-h-0 min-w-0 flex-col">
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
          className={`mx-auto flex min-h-0 w-full flex-1 flex-col ${
            isCentered
              ? "justify-center"
              : "pb-2 sm:justify-center sm:pb-10 [@media(max-height:720px)]:pb-2"
          } ${isWide ? "max-w-[560px]" : "max-w-[480px]"}`}
        >
          {children}
          {/* As high as the top bar, so the step is in the middle of the
              screen. Gives way first when the step needs the room. */}
          {isCentered && (
            <div aria-hidden="true" className="h-14 shrink-[9999] sm:h-16" />
          )}
        </div>
      </section>
    </main>
  );
}

function SidePanel({ title, text }: AuthSideMessage) {
  return (
    <aside className="hidden min-h-0 flex-col overflow-hidden rounded-[32px] bg-[#0A4A25] text-white lg:flex">
      <div className="shrink-0 px-9 pt-9 xl:px-12 xl:pt-10 [@media(max-height:720px)]:pt-6">
        <span className="inline-flex rounded-[14px] bg-white px-3.5 py-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/factsscan-logo.png"
            alt="FactsScan"
            width={133}
            height={40}
            className="h-10 w-auto"
          />
        </span>

        {/* Fixed height, so the mascot does not move between steps. */}
        <div className="mt-8 min-h-[190px] xl:min-h-[204px] [@media(max-height:720px)]:mt-5 [@media(max-height:720px)]:min-h-[150px]">
          <p className="max-w-[520px] text-balance text-[40px] leading-[1.05] font-black tracking-[-0.025em] xl:text-[50px] [@media(max-height:720px)]:text-[34px]">
            {title}
          </p>
          <p className="mt-3.5 max-w-[430px] text-pretty text-[16px] leading-[1.5] font-medium text-[#D5EBDC] xl:text-[18px] [@media(max-height:720px)]:mt-2.5 [@media(max-height:720px)]:text-[15px]">
            {text}
          </p>
        </div>
      </div>

      {/* Sized by the free space; 12% of the artwork is empty below the shoes. */}
      <div className="relative z-10 min-h-0 flex-1 [container-type:size]">
        <OnboardingMascot
          variant="panel"
          sizes="560px"
          eager
          className="absolute bottom-0 left-1/2 h-[min(96cqw,120cqh,560px)] w-[min(96cqw,120cqh,560px)] max-w-none -translate-x-1/2 translate-y-[13%]"
        />
      </div>

      <GradeStrip className="h-[88px] text-[34px] [@media(max-height:720px)]:h-14 [@media(max-height:720px)]:text-[24px]" />
    </aside>
  );
}
