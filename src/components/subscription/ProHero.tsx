import type { ProHeroContent } from "@/types/subscription";
import { SparklesIcon } from "./SubscriptionIcons";

interface ProHeroProps {
  hero: ProHeroContent;
}

export default function ProHero({ hero }: ProHeroProps) {
  return (
    <section
      aria-labelledby="pro-hero-heading"
      className="relative overflow-hidden text-center text-white rounded-[24px] px-5 py-9 sm:px-10 sm:py-11 mb-8 sm:mb-10 shadow-[0_14px_36px_rgba(0,132,58,0.18)]"
      style={{
        background: "linear-gradient(160deg, #00B249, #00843A)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full bg-white/10 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[#22c55e]/20 blur-2xl"
      />

      <div className="relative z-10 max-w-2xl mx-auto">
        {hero.badge && (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFC800] text-[#111827] text-xs font-extrabold tracking-wider uppercase shadow-sm mb-4">
            <SparklesIcon className="w-3.5 h-3.5" />
            {hero.badge}
          </span>
        )}

        <h1
          id="pro-hero-heading"
          className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight leading-[1.12] text-white"
        >
          {hero.title}
        </h1>

        {hero.subtitle && (
          <p className="mt-3 text-sm sm:text-base lg:text-[17px] text-white/95 font-medium max-w-xl mx-auto leading-relaxed">
            {hero.subtitle}
          </p>
        )}

        {Array.isArray(hero.chips) && hero.chips.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-white/95">
            {hero.chips.map((chip) => (
              <span
                key={chip}
                className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs"
              >
                {chip}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
