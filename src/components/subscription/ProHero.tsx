import Image from "next/image";
import { Check } from "lucide-react";
import type { ProHeroContent } from "@/types/subscription";

interface ProHeroProps {
  hero: ProHeroContent;
  /** Id of the plans section "Choose your plan" goes to; no button without it. */
  plansId?: string;
}

export default function ProHero({ hero, plansId }: ProHeroProps) {
  return (
    <section
      aria-labelledby="pro-hero-heading"
      className="relative mb-7 flex flex-col overflow-hidden rounded-[28px] bg-[#07341D] text-white md:flex-row"
    >
      {/* Above the mascot side, so nothing can cover the text or the button. */}
      <div className="relative z-10 flex min-w-0 flex-col items-start justify-center px-[22px] py-7 md:flex-[1.25_1_340px] md:p-[clamp(28px,3.6vw,52px)]">
        <div className="flex flex-wrap items-center gap-2">
          <Image
            src="/images/subscription/factsscan-logo-outlined.png"
            alt="FactsScan"
            width={401}
            height={112}
            loading="eager"
            className="h-auto w-[172px]"
          />
          <Image
            src="/images/subscription/pro-plus-badge.png"
            alt="Pro+"
            width={166}
            height={58}
            loading="eager"
            className="h-auto w-[84px]"
          />
        </div>

        <h1
          id="pro-hero-heading"
          className="mt-5 text-[clamp(40px,4.4vw,62px)] leading-[1.04] font-extrabold tracking-[-0.035em] text-balance"
        >
          {hero.title}
        </h1>

        {hero.subtitle && (
          <p className="mt-4 max-w-[460px] text-[clamp(16px,1.25vw,18px)] leading-[1.55] font-medium text-[#D6E8DD]">
            {hero.subtitle}
          </p>
        )}

        {Array.isArray(hero.chips) && hero.chips.length > 0 && (
          <ul className="mt-[22px] flex flex-wrap gap-x-[22px] gap-y-2.5 text-[15px] font-bold">
            {hero.chips.map((chip) => (
              <li key={chip} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FFC800] text-[#07341D]"
                >
                  <Check size={13} strokeWidth={3.4} />
                </span>
                {chip}
              </li>
            ))}
          </ul>
        )}

        {plansId && (
          <a
            href={`#${plansId}`}
            className="mt-7 inline-flex min-h-[54px] items-center justify-center rounded-[14px] bg-[#FFC800] px-7 text-[16px] font-extrabold text-[#111827] transition hover:bg-[#FFD633] focus-visible:ring-3 focus-visible:ring-white focus-visible:outline-none"
          >
            Choose your plan
          </a>
        )}
      </div>

      <div className="relative flex min-w-0 items-end justify-center overflow-hidden pt-6 md:flex-[1_1_300px]">
        <span
          aria-hidden="true"
          className="absolute -bottom-[90px] left-1/2 aspect-square w-[min(460px,96%)] -translate-x-1/2 rounded-full bg-[#00A859]"
        />
        <Image
          src="/images/onboarding/mascot-panel.png"
          alt=""
          width={1024}
          height={1024}
          sizes="(min-width: 768px) 500px, 100vw"
          loading="eager"
          className="relative -mt-7 -mb-[30px] h-auto w-full max-w-[500px]"
        />
      </div>
    </section>
  );
}
