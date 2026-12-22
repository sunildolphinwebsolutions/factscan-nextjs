"use client";

import React from "react";

interface LemonIllustrationProps {
  className?: string;
}

export default function LemonIllustration({
  className = "h-[78px] w-[78px] min-[400px]:h-[92px] min-[400px]:w-[92px] sm:h-[104px] sm:w-[104px]",
}: LemonIllustrationProps) {
  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      {/* Soft warm glow */}
      <div className="pointer-events-none absolute inset-2 rounded-full bg-[#FEF08A]/45 blur-xl" />

      <svg
        viewBox="0 0 120 120"
        className="relative h-full w-full drop-shadow-[0_10px_18px_rgba(245,158,11,0.18)]"
        fill="none"
      >
        <defs>
          <radialGradient
            id="fs-lemon-body"
            cx="40%"
            cy="32%"
            r="68%"
            fx="36%"
            fy="28%"
          >
            <stop offset="0%" stopColor="#FFF59D" />
            <stop offset="42%" stopColor="#FFE14D" />
            <stop offset="82%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#F59E0B" />
          </radialGradient>
          <linearGradient
            id="fs-lemon-leaf"
            x1="20"
            y1="18"
            x2="58"
            y2="42"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#A3E635" />
            <stop offset="55%" stopColor="#65A30D" />
            <stop offset="100%" stopColor="#4D7C0F" />
          </linearGradient>
          <radialGradient id="fs-lemon-tip" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FDBA74" />
            <stop offset="100%" stopColor="#EA580C" />
          </radialGradient>
        </defs>

        {/* Lemon leaf */}
        <path
          d="M52 34C42 22 25 20 16 29C22 41 37 45 50 38C51 37 52 35.5 52 34Z"
          fill="url(#fs-lemon-leaf)"
        />
        <path
          d="M21 30C31 32 41 35 49 36.5"
          stroke="#ECFCCB"
          strokeOpacity="0.6"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Lemon body tilted subtly like the reference design */}
        <g transform="rotate(28 63 63)">
          {/* Bottom nipple */}
          <path
            d="M56 97C57 104 60 107 63 107C66 107 69 104 70 97H56Z"
            fill="url(#fs-lemon-tip)"
            opacity="0.9"
          />
          {/* Main citrus silhouette */}
          <ellipse cx="63" cy="63" rx="30" ry="37" fill="url(#fs-lemon-body)" />
          {/* Top highlight */}
          <ellipse
            cx="50"
            cy="46"
            rx="9"
            ry="15"
            transform="rotate(14 50 46)"
            fill="#FFFFFF"
            fillOpacity="0.32"
          />
          {/* Soft warm lower-right shading */}
          <path
            d="M84 44C91 58 90 79 76 92C70 97 64 99 58 99C76 97 92 78 88 53C87 49 85.5 46.5 84 44Z"
            fill="#EA580C"
            fillOpacity="0.16"
          />
        </g>
      </svg>
    </div>
  );
}
