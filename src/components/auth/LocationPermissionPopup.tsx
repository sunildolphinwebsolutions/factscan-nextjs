"use client";

import React, { useState } from "react";

export type LocationPermissionChoice = "while-using" | "once" | "denied";

export interface LocationPermissionResult {
  permission: LocationPermissionChoice;
  coords?: {
    latitude: number;
    longitude: number;
  };
}

interface LocationPermissionPopupProps {
  onSelect: (result: LocationPermissionResult) => void;
  onDismiss: () => void;
}

export default function LocationPermissionPopup({
  onSelect,
  onDismiss,
}: LocationPermissionPopupProps) {
  const [requesting, setRequesting] = useState<LocationPermissionChoice | null>(
    null
  );

  const handleAllow = (choice: "while-using" | "once") => {
    if (requesting) return;

    if (
      typeof window === "undefined" ||
      typeof navigator === "undefined" ||
      !("geolocation" in navigator)
    ) {
      onSelect({ permission: choice });
      return;
    }

    setRequesting(choice);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setRequesting(null);
        onSelect({
          permission: choice,
          coords: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
        });
      },
      () => {
        setRequesting(null);
        onSelect({ permission: "denied" });
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 60000,
      }
    );
  };

  const handleDeny = () => {
    if (requesting) return;
    onSelect({ permission: "denied" });
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/35 p-3 backdrop-blur-[3px] min-[400px]:p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="location-popup-title"
      aria-describedby="location-popup-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget && !requesting) {
          onDismiss();
        }
      }}
    >
      <div
        style={{ fontFamily: "var(--font-red-hat-display), system-ui, sans-serif" }}
        className="max-h-[92dvh] w-full max-w-[356px] overflow-y-auto overscroll-contain rounded-[22px] bg-white px-5 pt-7 pb-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.22)] min-[400px]:max-w-[384px] min-[400px]:rounded-[24px] min-[400px]:px-6 sm:max-w-[400px] sm:pt-8 sm:pb-7 [@media(max-height:520px)]:pt-5 [@media(max-height:520px)]:pb-4"
      >
        {/* Blue Circular Location Pin Icon */}
        <div
          aria-hidden="true"
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB] min-[400px]:h-14 min-[400px]:w-14"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="min-[400px]:h-[26px] min-[400px]:w-[26px]"
          >
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </div>

        {/* Title & Description */}
        <h3
          id="location-popup-title"
          className="mt-4 text-balance text-[18px] leading-[1.28] font-extrabold tracking-tight text-[#111827] min-[400px]:text-[20px] sm:text-[21px]"
        >
          Allow FactsScan to access this device&apos;s location?
        </h3>

        <p
          id="location-popup-desc"
          className="mx-auto mt-2.5 max-w-[34ch] text-[12.5px] leading-[1.48] font-medium text-[#374151] min-[400px]:text-[13.5px] sm:text-[14px]"
        >
          We use your location to show products and prices available near you.
        </p>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            disabled={requesting !== null}
            onClick={() => handleAllow("while-using")}
            className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-fs-app-green px-4 text-[13.5px] font-bold text-white shadow-[0_4px_12px_rgba(0,107,46,0.18)] transition hover:bg-fs-app-green-hover disabled:cursor-wait disabled:opacity-75 min-[400px]:h-[48px] min-[400px]:text-[14.5px]"
          >
            {requesting === "while-using" ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
                <span>Requesting location...</span>
              </>
            ) : (
              "While using the app"
            )}
          </button>

          <button
            type="button"
            disabled={requesting !== null}
            onClick={() => handleAllow("once")}
            className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#DDE5DF] bg-white px-4 text-[13.5px] font-bold text-[#111827] transition hover:border-[#C5D2C9] hover:bg-[#F7FAF8] disabled:cursor-wait disabled:opacity-70 min-[400px]:h-[48px] min-[400px]:text-[14.5px]"
          >
            {requesting === "once" ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-fs-app-green/30 border-t-fs-app-green"
                />
                <span>Requesting location...</span>
              </>
            ) : (
              "Only this time"
            )}
          </button>

          <button
            type="button"
            disabled={requesting !== null}
            onClick={handleDeny}
            className="flex h-[46px] w-full cursor-pointer items-center justify-center rounded-full border border-[#DDE5DF] bg-white px-4 text-[13.5px] font-bold text-[#111827] transition hover:border-[#C5D2C9] hover:bg-[#F7FAF8] disabled:cursor-not-allowed disabled:opacity-60 min-[400px]:h-[48px] min-[400px]:text-[14.5px]"
          >
            Don&apos;t allow
          </button>
        </div>
      </div>
    </div>
  );
}
