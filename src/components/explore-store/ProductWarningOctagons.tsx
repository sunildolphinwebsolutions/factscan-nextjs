"use client";

import { useEffect, useMemo, useState } from "react";
import { CircleCheckIcon } from "./StoreIcons";
import { StoreProduct } from "./types";

interface ProductWarningOctagonsProps {
  product: StoreProduct;
}

const EAN_L = [
  "0001101",
  "0011001",
  "0010011",
  "0111101",
  "0100011",
  "0110001",
  "0101111",
  "0111011",
  "0110111",
  "0001011",
];
const EAN_G = [
  "0100111",
  "0110011",
  "0011011",
  "0100001",
  "0011101",
  "0111001",
  "0000101",
  "0010001",
  "0001001",
  "0010111",
];
const EAN_R = [
  "1110010",
  "1100110",
  "1101100",
  "1000010",
  "1011100",
  "1001110",
  "1010000",
  "1000100",
  "1001000",
  "1110100",
];
const EAN_PARITY = [
  "LLLLLL",
  "LLGLGG",
  "LLGGLG",
  "LLGGGL",
  "LGLLGG",
  "LGGLLG",
  "LGGGLL",
  "LGLGLG",
  "LGLGGL",
  "LGGLGL",
];

function encodeEan13Modules(code: string): { bits: string; isGuard: boolean[] } {
  const digits = code.replace(/\D/g, "").padEnd(13, "0").slice(0, 13);
  const first = Number(digits[0]);
  const parity = EAN_PARITY[first] ?? EAN_PARITY[0];

  let bits = "101";
  const isGuard: boolean[] = [true, true, true];

  for (let i = 1; i <= 6; i += 1) {
    const d = Number(digits[i]);
    const enc = parity[i - 1] === "G" ? EAN_G[d] : EAN_L[d];
    bits += enc;
    for (let k = 0; k < 7; k += 1) isGuard.push(false);
  }

  bits += "01010";
  for (let k = 0; k < 5; k += 1) isGuard.push(true);

  for (let i = 7; i <= 12; i += 1) {
    const d = Number(digits[i]);
    bits += EAN_R[d];
    for (let k = 0; k < 7; k += 1) isGuard.push(false);
  }

  bits += "101";
  isGuard.push(true, true, true);

  return { bits, isGuard };
}

function generateEan13(id: string): string {
  let hash = 8906177;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) % 1000000;
  }
  const suffix = String(hash).padStart(6, "0");
  return `8906177${suffix}`;
}

export default function ProductWarningOctagons({
  product,
}: ProductWarningOctagonsProps) {
  const [copiedBarcode, setCopiedBarcode] = useState(false);
  const [showFoplInfo, setShowFoplInfo] = useState(false);

  useEffect(() => {
    if (!showFoplInfo) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowFoplInfo(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showFoplInfo]);

  const barcode = useMemo(() => generateEan13(product.id), [product.id]);

  // Real EAN-13 module encoding with taller guard bars
  const ean = useMemo(() => encodeEan13Modules(barcode), [barcode]);

  const handleCopyBarcode = async () => {
    try {
      await navigator.clipboard.writeText(barcode);
      setCopiedBarcode(true);
      window.setTimeout(() => setCopiedBarcode(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="space-y-4">
      {/* Front-of-Pack Warning Labels */}
      {product.warnings.length > 0 && (
        <section
          aria-labelledby="warning-title"
          className="rounded-2xl border border-[#D82024]/35 bg-[#FFF5F5] px-[18px] pb-[17px] pt-[14px]"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="warning-title"
              className="text-[17.28px] font-extrabold text-[#211B1B]"
            >
              Front-of-Pack Warning Labels
            </h2>
            <button
              type="button"
              onClick={() => setShowFoplInfo(true)}
              aria-label="How Front-of-Pack Warning Labels work"
              title="How These Warnings Work"
              className="grid h-6 w-6 cursor-pointer place-items-center rounded-full border border-[#D82024]/45 text-xs font-black text-[#D82024] transition-colors hover:bg-[#D82024]/10"
            >
              !
            </button>
          </div>

          <ul className="mt-3.5 flex flex-wrap gap-3.5">
            {product.warnings.map((warning) => (
              <li
                key={warning}
                className="relative flex h-[85.2px] w-[98px] items-center justify-center p-[1.5px]"
                style={{
                  backgroundColor: "#D82024",
                  clipPath:
                    "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
                }}
              >
                <div
                  className="flex h-full w-full items-center justify-center p-[1.5px]"
                  style={{
                    backgroundColor: "#FFFFFF",
                    clipPath:
                      "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
                  }}
                >
                  <div
                    className="flex h-[79.2px] w-[92px] items-center justify-center px-2 text-center text-white"
                    style={{
                      backgroundColor: "#D82024",
                      clipPath:
                        "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
                    }}
                  >
                    <span className="text-[12px] font-black uppercase leading-[1.12] tracking-[0.01em]">
                      {warning}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {showFoplInfo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fopl-info-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowFoplInfo(false)}
        >
          <div
            className="relative w-full max-w-[620px] rounded-[16px] bg-white px-6 pb-7 pt-5 shadow-xl"
            style={{ fontFamily: '"Red Hat Display", sans-serif' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowFoplInfo(false)}
                aria-label="Close"
                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-[#E52E04] text-white transition-opacity hover:opacity-90"
              >
                <svg
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                >
                  <path d="M4 4l8 8M12 4l-8 8" />
                </svg>
              </button>
            </div>

            <h3
              id="fopl-info-title"
              className="mb-4 mt-0 text-center text-[17px] font-bold leading-[22px] text-[#111111]"
            >
              How These Warnings Work
            </h3>

            <div className="space-y-4 text-[14px] font-medium leading-[1.55] text-[#666669]">
              <p className="m-0">
                FactsScan checks nutrients against defined limits per
                100g/100ml. A warning highlights a specific nutrient to be
                mindful of and does not mean the entire product is unhealthy.
              </p>

              <p className="m-0">
                These warnings can help you make informed choices and manage
                your risk of lifestyle-related conditions.
              </p>

              <p className="m-0">
                <strong className="font-bold text-[#111111]">Reference:</strong>{" "}
                General adult reference values based on FSSAI/ICMR guidelines.
                Individual nutritional needs may vary.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Barcode Row (authentic EAN-13 SVG, max 190 x 67.25). Laid out by the
          card's own width (container query): stacked and centred when narrow,
          side by side once there is room for both. */}
      <div className="@container">
        <div className="flex flex-col items-center gap-3 py-1 text-center @[25rem]:flex-row @[25rem]:gap-5 @[25rem]:text-left">
          <div className="w-full max-w-[190px] shrink-0">
            <svg
              viewBox="0 0 218 76"
              preserveAspectRatio="xMidYMid meet"
              className="block h-auto w-full"
              role="img"
              aria-label={`Barcode ${barcode}`}
            >
              <rect width="218" height="76" fill="#FFFFFF" />
              {Array.from(ean.bits).map((bit, idx) =>
                bit === "1" ? (
                  <rect
                    key={idx}
                    x={18 + idx * 1.95}
                    y={4}
                    width={1.95}
                    height={ean.isGuard[idx] ? 58 : 51}
                    fill="#000000"
                  />
                ) : null,
              )}
              <text
                x="6"
                y="70"
                fontSize="12"
                fontFamily="monospace"
                fontWeight="600"
                fill="#000000"
              >
                {barcode[0]}
              </text>
              <text
                x="63"
                y="70"
                textAnchor="middle"
                fontSize="12"
                fontFamily="monospace"
                fontWeight="600"
                letterSpacing="1.8"
                fill="#000000"
              >
                {barcode.slice(1, 7)}
              </text>
              <text
                x="156"
                y="70"
                textAnchor="middle"
                fontSize="12"
                fontFamily="monospace"
                fontWeight="600"
                letterSpacing="1.8"
                fill="#000000"
              >
                {barcode.slice(7, 13)}
              </text>
            </svg>
          </div>

          <div className="min-w-0 @[25rem]:flex-1">
            <p className="text-[12px] font-bold uppercase tracking-wide text-[#4A5E52]">
              Barcode
            </p>
            <div className="mt-0.5 flex items-center justify-center gap-1.5 @[25rem]:justify-start">
              <span className="whitespace-nowrap text-[15px] font-extrabold tabular-nums tracking-[0.04em] text-[#14261B] @[25rem]:text-[16px]">
                {barcode}
              </span>
              <button
                type="button"
                onClick={handleCopyBarcode}
                aria-label="Copy barcode"
                title={copiedBarcode ? "Copied!" : "Copy barcode"}
                className="grid min-h-8 min-w-8 shrink-0 cursor-pointer place-items-center rounded-md p-1 text-[#00843A] transition hover:bg-[#E8F5EC]"
              >
                {copiedBarcode ? (
                  <span className="text-[11px] font-black">Copied</span>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                )}
              </button>
            </div>
            <p className="mt-1 text-[12.5px] font-semibold text-[#4A5E52]">
              Scan with FactsScan to open the report.
            </p>
          </div>
        </div>
      </div>

      {/* Buy Now Links */}
      {product.buyNow?.isBuyNow && product.buyNow.links.length > 0 && (
        <div className="rounded-2xl border border-[#DCE5DF] bg-[#F7FAF8] p-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0A5C2B]">
            Buy Now
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2.5">
            {product.buyNow.links.map((item) => {
              const isAmazon =
                item.key?.toLowerCase().includes("amazon") ||
                item.name?.toLowerCase().includes("amazon");
              const fallbackIcon = isAmazon ? "/images/amazon-icon.png" : "";
              const iconSrc = item.iconUrl || fallbackIcon;

              return (
                <a
                  key={item.key}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#CFE5D7] bg-white px-4 py-2.5 text-xs font-extrabold text-[#14261B] shadow-2xs transition hover:border-[#00843A] hover:bg-[#E8F5EC]"
                >
                  {iconSrc && (
                    <img
                      src={iconSrc}
                      alt={item.name}
                      className="h-5 w-5 shrink-0 rounded-sm object-contain"
                      onError={(e) => {
                        if (fallbackIcon && e.currentTarget.src !== fallbackIcon) {
                          e.currentTarget.src = fallbackIcon;
                        } else {
                          e.currentTarget.style.display = "none";
                        }
                      }}
                    />
                  )}
                  <span>Buy on {item.name}</span>
                  <span aria-hidden="true" className="text-[#00843A]">
                    ↗
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      )}

      {/* Dark-Green App CTA Bar (642.7 x 84.77, padding 18px 20px) */}
      <div
        id="getapp"
        className="flex min-h-[84.77px] flex-col items-start justify-between gap-4 rounded-2xl bg-[#0A5C2B] px-4 py-4 text-white shadow-sm sm:flex-row sm:items-center sm:px-5 sm:py-[18px]"
      >
        <div>
          <b className="block text-[16px] font-black leading-tight">
            Get the full report
          </b>
          <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-white/85">
            <CircleCheckIcon className="h-3.5 w-3.5 text-[#BEF264]" />
            Free in the FactsScan app
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="https://apps.apple.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-[#09150E] px-3 text-white transition hover:bg-[#112419]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
            </svg>
            <span className="leading-tight">
              <small className="block text-[8.5px] font-medium text-white/75">
                Download on the
              </small>
              <strong className="block text-[12px] font-extrabold">
                App Store
              </strong>
            </span>
          </a>

          <a
            href="https://play.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-[#09150E] px-3 text-white transition hover:bg-[#112419]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.802 8.99l-2.303 2.303-8.635-8.635z" />
            </svg>
            <span className="leading-tight">
              <small className="block text-[8.5px] font-medium text-white/75">
                GET IT ON
              </small>
              <strong className="block text-[12px] font-extrabold">
                Google Play
              </strong>
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}

