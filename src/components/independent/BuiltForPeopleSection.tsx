"use client";

import { useState } from "react";

const TRUST_PILLS = [
  "Independent scores",
  "Zero paid rankings",
  "Sponsored always labelled",
];

function BalanceScaleIllustration() {
  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[250px] items-center justify-center sm:max-w-[320px] lg:max-w-[340px]">
      {/* Soft ambient halo */}
      <div
        className="pointer-events-none absolute h-48 w-48 rounded-full bg-[#22C55E]/10 blur-3xl sm:h-64 sm:w-64"
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 360 300"
        className="relative h-auto w-full drop-shadow-[0_18px_28px_rgba(10,92,43,0.12)]"
        role="img"
        aria-label="Balance scale comparing a packaged product and FactsScan consumer health"
      >
        <defs>
          <linearGradient id="pillarGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="50%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="baseTopGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <linearGradient id="baseSideGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="50%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
          <radialGradient id="goldOrbGrad" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFF08A" />
            <stop offset="55%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#CA8A04" />
          </radialGradient>
          <linearGradient id="panGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#CA8A04" />
          </linearGradient>
          <linearGradient id="coralBoxGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="55%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="180" cy="264" rx="76" ry="14" fill="rgba(10,92,43,0.10)" />

        {/* 3D Cylindrical Base */}
        <path
          d="M112 240 L112 254 A68 18 0 0 0 248 254 L248 240 Z"
          fill="url(#baseSideGrad)"
        />
        <ellipse cx="180" cy="240" rx="68" ry="18" fill="url(#baseTopGrad)" />
        <ellipse
          cx="180"
          cy="238"
          rx="22"
          ry="6"
          fill="#047857"
          opacity="0.35"
        />

        {/* Vertical Pillar */}
        <rect
          x="172"
          y="72"
          width="16"
          height="168"
          rx="8"
          fill="url(#pillarGrad)"
        />

        {/* Animated Rocking Beam + Pans */}
        <g className="fs-scale-beam">
          {/* Horizontal Beam */}
          <rect
            x="66"
            y="67"
            width="228"
            height="10"
            rx="5"
            fill="url(#pillarGrad)"
          />

          {/* Left Hanger + Coral 3D Box + Pan */}
          <line
            x1="84"
            y1="77"
            x2="84"
            y2="144"
            stroke="#94A3B8"
            strokeWidth="2.5"
          />
          <rect
            x="67"
            y="96"
            width="34"
            height="46"
            rx="6"
            fill="url(#coralBoxGrad)"
          />
          <rect
            x="72"
            y="102"
            width="10"
            height="34"
            rx="3"
            fill="rgba(255,255,255,0.22)"
          />
          <path d="M46 142 Q84 164 122 142 Z" fill="url(#panGrad)" />
          <ellipse cx="84" cy="142" rx="38" ry="7" fill="#FEF08A" />

          {/* Right Hanger + Golden Lemon Sphere + Pan */}
          <line
            x1="276"
            y1="77"
            x2="276"
            y2="144"
            stroke="#94A3B8"
            strokeWidth="2.5"
          />
          <circle cx="276" cy="122" r="21" fill="url(#goldOrbGrad)" />
          <ellipse
            cx="269"
            cy="113"
            rx="6"
            ry="4"
            fill="rgba(255,255,255,0.45)"
          />
          <path d="M238 142 Q276 164 314 142 Z" fill="url(#panGrad)" />
          <ellipse cx="276" cy="142" rx="38" ry="7" fill="#FEF08A" />
        </g>

        {/* Top Pivot Gold Sphere */}
        <circle cx="180" cy="70" r="12" fill="url(#goldOrbGrad)" />
      </svg>
    </div>
  );
}

export default function BuiltForPeopleSection() {
  const [showModal, setShowModal] = useState(false);

  return (
    <section
      id="independent"
      className="w-full bg-[#EDF5EF] px-4 py-16 sm:px-10 sm:py-24 lg:px-16"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-12 xl:grid-cols-[696px_1fr]">
        {/* Left Column */}
        <div>
          <h2 className="fs-h2-display text-[#0A5C2B]">
            <span className="block">Built for People,</span>
            <span className="mt-2 mb-3.5 block text-[#00843A] sm:mt-[10px] sm:mb-[16px]">
              <span className="block">Not</span>
              <span className="block">Brands.</span>
            </span>
          </h2>

          {/* Trust Pills */}
          <div className="flex flex-wrap gap-2 sm:gap-2.5">
            {TRUST_PILLS.map((pill) => (
              <span
                key={pill}
                className="inline-flex items-center rounded-full border border-[#DCE8E0] bg-white px-3.5 py-2 text-xs font-bold text-[#0A5C2B] shadow-[0_2px_8px_rgba(10,92,43,0.04)] sm:px-[18px] sm:py-[10px] sm:text-[15px] lg:text-[17px]"
              >
                {pill}
              </span>
            ))}
          </div>

          <p className="fs-p-lead mt-5 max-w-[572px] text-[#4A5E52]">
            Scores are calculated independently using a fixed methodology.
            Brands can promote A and B grade products in spaces marked
            Sponsored, but they can never pay to change a score, a ranking or an
            alternative.
          </p>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="mt-5 inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-full border-[1.5px] border-[#00843A]/55 bg-white px-5 py-2.5 text-sm font-bold text-[#00843A] transition hover:border-[#00843A] hover:bg-[#F5FCF7] sm:mt-[22px] sm:min-h-[50px] sm:px-6 sm:text-[16px]"
          >
            Why FactsScan is independent
          </button>
        </div>

        {/* Right Column: 3D Balance Scale */}
        <BalanceScaleIllustration />
      </div>

      {/* Independence Methodology Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-[#E1F3E7] px-3 py-1 text-xs font-bold text-[#0A5C2B]">
                  Our Independence Pledge
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-[#14261B]">
                  Why FactsScan is Independent
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="cursor-pointer rounded-full bg-[#F3F4F6] px-2.5 py-1 text-xs font-bold text-[#4B5563] hover:bg-[#E5E7EB]"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#4A5E52]">
              <div className="rounded-2xl bg-[#F4FAF6] p-4">
                <div className="font-bold text-[#0A5C2B]">
                  1. Fixed scoring methodology
                </div>
                <p className="mt-1">
                  Every product is graded from A to E using the same transparent
                  nutrition, sugar, sodium, saturated fat, and processing rules.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4FAF6] p-4">
                <div className="font-bold text-[#0A5C2B]">
                  2. Zero paid rankings or score edits
                </div>
                <p className="mt-1">
                  No brand can pay to boost a product&apos;s score, suppress red
                  warnings, or alter healthier swap recommendations.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4FAF6] p-4">
                <div className="font-bold text-[#0A5C2B]">
                  3. Sponsored placements clearly labelled
                </div>
                <p className="mt-1">
                  Only Grade A &amp; B products may appear in clearly marked
                  Sponsored slots—never Grade C, D, or E items.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="mt-6 w-full cursor-pointer rounded-full bg-[#00843A] py-2.5 text-sm font-bold text-white transition hover:bg-[#006D30]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

