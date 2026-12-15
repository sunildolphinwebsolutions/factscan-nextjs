"use client";
"use client";

interface MiniPack {
  brand: string;
  subtitle: string;
  score: string;
  grade: "A" | "B";
  gradeColor: string;
  shape: "pouch" | "box";
  c1: string;
  c2: string;
  c3: string;
}

const MINI_PACKS: MiniPack[] = [
  {
    brand: "RAGI ROOTS",
    subtitle: "Flour Stone-ground",
    score: "91/100",
    grade: "A",
    gradeColor: "#00A651",
    shape: "pouch",
    c1: "#7B3F2A",
    c2: "#3F1E12",
    c3: "#C58A70",
  },
  {
    brand: "GREEN LADLE",
    subtitle: "100% Wholegrain",
    score: "88/100",
    grade: "A",
    gradeColor: "#00A651",
    shape: "box",
    c1: "#E3C68E",
    c2: "#9A7B40",
    c3: "#FFF0C9",
  },
  {
    brand: "GREEN LADLE",
    subtitle: "Lightly Salted",
    score: "77/100",
    grade: "B",
    gradeColor: "#7CC243",
    shape: "pouch",
    c1: "#26A69A",
    c2: "#00695C",
    c3: "#80CBC4",
  },
];

export default function ExplorePlayMeetSection() {
  return (
    <section className="w-full bg-white px-4 py-8 sm:px-10 sm:py-24 lg:px-16">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-[var(--fs-mint-pill)] px-3.5 py-1.5 text-xs font-semibold text-[var(--fs-green-primary)]">
            New on factsscan.com
          </span>
          <h2 className="fs-h2-section mt-4 text-[var(--fs-green-heading)]">
            Explore, play and meet the brands.
          </h2>
          <p className="fs-p-lead mt-3 text-[var(--fs-text-secondary)]">
            Check any product&apos;s score on the web, play a 2-minute food game,
            and see how your favourite brands make their food.
          </p>
        </div>

        {/* 3-Card Bento Grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr]">
          {/* Card 1: Explore Store */}
          <a
            href="/store"
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#00AC53] to-[var(--fs-green-store-dark)] p-5 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg sm:rounded-3xl sm:p-7 md:col-span-2 lg:col-span-1"
          >
            <div>
              <h3 className="fs-h3-card">
                Explore Store
              </h3>
              <p className="fs-p-compact mt-2 max-w-md text-white/90">
                Browse products by goal: high protein, low sugar, millet and
                more. Buy the good ones in one tap.
              </p>

              {/* 3 Mini Product Cards */}
              <div className="mt-5 grid grid-cols-3 gap-1.5 sm:mt-6 sm:gap-2.5">
                {MINI_PACKS.map((pack, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center rounded-xl bg-white px-1.5 py-2.5 text-center shadow-sm sm:rounded-2xl sm:px-2 sm:py-3"
                  >
                    {/* Stylized Pack */}
                    <div
                      className={`relative flex h-14 w-11 flex-col items-center justify-center overflow-hidden shadow-sm sm:h-16 sm:w-14 ${pack.shape === "pouch" ? "rounded-lg" : "rounded-sm"
                        }`}
                      style={{
                        background: `linear-gradient(145deg, ${pack.c1}, ${pack.c2})`,
                      }}
                      aria-hidden="true"
                    >
                      <div
                        className="absolute inset-x-0 top-0 h-2 opacity-60"
                        style={{ backgroundColor: pack.c3 }}
                      />
                      <div className="mx-1 rounded bg-white/95 px-1 py-1 text-center shadow-xs">
                        <div className="text-[6.5px] font-black leading-tight text-[#111827]">
                          {pack.brand}
                        </div>
                        <div className="text-[5.5px] leading-tight text-[#4B5563]">
                          {pack.subtitle}
                        </div>
                      </div>
                    </div>

                    <span className="mt-2 text-[10px] font-bold text-[#111827] sm:text-[11px]">
                      {pack.score}
                    </span>

                    {/* Grade Ribbon */}
                    <div
                      className="mt-1 flex flex-col items-center rounded-md px-2.5 py-1 text-white"
                      style={{ backgroundColor: pack.gradeColor }}
                    >
                      <span className="text-[7px] font-bold tracking-wider uppercase">
                        GRADE
                      </span>
                      <span className="text-sm font-black leading-none">
                        {pack.grade}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <span className="mt-6 inline-flex items-center gap-1 text-sm font-bold text-white group-hover:underline">
              Open the store <span aria-hidden="true">›</span>
            </span>
          </a>

          {/* Card 2: Games */}
          <a
            href="/games"
            className="group relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-2xl bg-[var(--fs-yellow-game)] p-5 text-[var(--fs-text-primary)] shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg sm:min-h-[340px] sm:rounded-3xl sm:p-7"
          >
            <div className="relative z-10">
              <h3 className="fs-h3-card text-[#1F2937]">
                Games
              </h3>
              <p className="fs-p-compact mt-2 max-w-[24ch] text-[#5A4A10]">
                Which is healthier? A new daily game every day. Keep your streak
                and earn points.
              </p>
            </div>

            <img
              src="/mascot-lemon.png"
              alt="FactsScan lemon mascot"
              className="pointer-events-none absolute bottom-3 right-2 h-32 w-32 object-contain mix-blend-multiply drop-shadow-md transition-transform duration-300 group-hover:scale-105 sm:h-40 sm:w-40"
            />

            <span className="relative z-10 mt-6 inline-flex items-center gap-1 text-sm font-bold text-[#3D2F00] group-hover:underline">
              Play today&apos;s game <span aria-hidden="true">›</span>
            </span>
          </a>

          {/* Card 3: Inside the Brand */}
          <a
            href="/brands"
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--fs-brown-brand-from)] to-[var(--fs-brown-brand-to)] p-5 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg sm:rounded-3xl sm:p-7"
          >
            <div>
              <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-1 text-[11px] font-bold text-[#78350F]">
                Sponsored
              </span>
              <h3 className="fs-h3-card mt-3">
                Inside the Brand
              </h3>
              <p className="fs-p-compact mt-2 text-white/90">
                Real farms, real kitchens. See how Ragi Roots makes its millet
                snacks.
              </p>

              {/* Video Preview Box */}
              <div
                className="relative mt-5 flex min-h-[150px] items-center justify-center overflow-hidden rounded-2xl shadow-inner"
                style={{
                  background:
                    "radial-gradient(circle at 50% 45%, #B96528 0%, #7C3D12 65%, #5C2B0B 100%)",
                }}
              >
                {/* Subtle wooden/grain lines */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(12deg, rgba(255,255,255,0.18) 0px, rgba(255,255,255,0.18) 1px, transparent 1px, transparent 14px)",
                  }}
                />
                {/* Play Button */}
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/25 p-1.5 backdrop-blur-xs transition-transform duration-300 group-hover:scale-110">
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-white shadow-md">
                    <span className="ml-1 inline-block h-0 w-0 border-y-[9px] border-l-[15px] border-y-transparent border-l-[#007A37]" />
                  </div>
                </div>
              </div>
            </div>

            <span className="mt-6 inline-flex items-center gap-1 text-sm font-bold text-white group-hover:underline">
              See all brands <span aria-hidden="true">›</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

