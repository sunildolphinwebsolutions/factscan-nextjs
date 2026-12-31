import Image from "next/image";
import type { ProHeroContent } from "@/types/subscription";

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
        <Image
          src="/images/subscription/factsscan-logo-outlined.png"
          alt="FactsScan"
          width={401}
          height={112}
          loading="eager"
          className="mx-auto h-auto w-[180px] max-w-full sm:w-[220px] lg:w-[260px]"
        />

        {/* Pulled up over the empty space at the bottom of the logo image. */}
        <Image
          src="/images/subscription/pro-plus-badge.png"
          alt="Pro+"
          width={166}
          height={58}
          loading="eager"
          className="mx-auto -mt-1 h-auto w-[84px] sm:w-[96px] lg:w-[108px]"
        />

        <h1
          id="pro-hero-heading"
          className="mt-4 text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight leading-[1.12] text-white"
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
