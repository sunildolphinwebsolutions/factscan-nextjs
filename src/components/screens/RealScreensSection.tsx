"use client";

import { useEffect, useState } from "react";

interface AppScreenItem {
  id: string;
  src: string;
  title: string;
  subtitle: string;
}

const APP_SCREENS: AppScreenItem[] = [
  {
    id: "daily-nutrition",
    src: "/screens/daily-nutrition-guide.png",
    title: "Daily Nutrition Guide",
    subtitle: "Your targets for energy, protein, sugar and more",
  },
  {
    id: "portion-guide",
    src: "/screens/portion-guide.png",
    title: "Your Portion Guide",
    subtitle: "How much is right for you",
  },
  {
    id: "fop-warnings",
    src: "/screens/fop-warnings.png",
    title: "Front-of-Pack Warnings",
    subtitle: "Grade E, 7/100, four red warnings",
  },
];

export default function RealScreensSection() {
  const [activeIndex, setActiveIndex] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % APP_SCREENS.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + APP_SCREENS.length) % APP_SCREENS.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % APP_SCREENS.length);
  };

  const getRelativeSlot = (idx: number): "left" | "center" | "right" => {
    if (idx === activeIndex) return "center";
    if ((activeIndex - 1 + APP_SCREENS.length) % APP_SCREENS.length === idx) {
      return "left";
    }
    return "right";
  };

  return (
    <section className="w-full overflow-hidden bg-[var(--fs-mint-surface)] px-4 py-16 sm:px-10 sm:py-24 lg:px-16">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wide text-[var(--fs-green-eyebrow)]">
            Inside the app
          </p>
          <h2 className="fs-h2-section mt-3 text-[var(--fs-green-heading)]">
            Real screens from FactsScan
          </h2>
          <p className="fs-p-lead mt-3 text-[var(--fs-text-secondary)] sm:mt-4">
            Front-of-pack warnings, your daily nutrition guide and your personal
            portion guide, exactly as they look in the app.
          </p>
        </div>

        {/* 3-Screen Perspective Carousel */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative mx-auto mt-8 flex h-[460px] max-w-5xl items-center justify-center [perspective:1200px] sm:mt-10 sm:h-[580px] md:h-[670px]"
        >
          {APP_SCREENS.map((screen, idx) => {
            const slot = getRelativeSlot(idx);

            const slotClasses =
              slot === "center"
                ? "z-20 opacity-100 blur-none [transform:translateX(0)_scale(1)_rotateY(0deg)]"
                : slot === "left"
                ? "z-10 opacity-75 blur-[2px] [transform:translateX(-105px)_scale(0.75)_rotateY(16deg)] sm:[transform:translateX(-210px)_scale(0.84)_rotateY(18deg)] md:[transform:translateX(-295px)_scale(0.86)_rotateY(18deg)]"
                : "z-10 opacity-75 blur-[2px] [transform:translateX(105px)_scale(0.75)_rotateY(-16deg)] sm:[transform:translateX(210px)_scale(0.84)_rotateY(-18deg)] md:[transform:translateX(295px)_scale(0.86)_rotateY(-18deg)]";

            return (
              <button
                key={screen.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View ${screen.title}`}
                className={`absolute flex flex-col items-center transition-all duration-500 ease-out focus:outline-none ${slotClasses}`}
              >
                <div className="relative w-[180px] sm:w-[240px] md:w-[290px]">
                  <img
                    src={screen.src}
                    alt={screen.title}
                    className="h-auto w-full select-none object-contain drop-shadow-[0_24px_38px_rgba(13,94,51,0.16)]"
                    draggable={false}
                  />
                </div>
                <div
                  className={`mt-3 max-w-[220px] text-center transition-opacity duration-300 sm:mt-4 sm:max-w-[270px] ${
                    slot === "center" ? "opacity-100" : "opacity-0 sm:opacity-70"
                  }`}
                >
                  <p className="text-sm font-extrabold text-[var(--fs-green-heading)] sm:text-lg">
                    {screen.title}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-[var(--fs-text-secondary)] sm:text-sm">
                    {screen.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Circular Prev / Next Controls */}
        <div className="mt-6 flex items-center justify-center gap-4 sm:mt-10">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous screen"
            className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-[var(--fs-green-primary)] bg-white/90 text-2xl leading-none font-medium text-[var(--fs-green-primary)] shadow-sm transition hover:bg-[var(--fs-green-primary)] hover:text-white sm:h-12 sm:w-12"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next screen"
            className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-[var(--fs-green-primary)] bg-white/90 text-2xl leading-none font-medium text-[var(--fs-green-primary)] shadow-sm transition hover:bg-[var(--fs-green-primary)] hover:text-white sm:h-12 sm:w-12"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}

