"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { ChevronRightIcon } from "./StoreIcons";
import { getProductImages } from "./storeService";
import { StoreProduct } from "./types";
import { FavoriteListPopover } from "./FavoriteListPopover";

interface ProductDetailStageProps {
  product: StoreProduct;
  isSaved: boolean;
  copiedShare: boolean;
  onToggleSave: () => void;
  onShare: () => void;
}

export default function ProductDetailStage({
  product,
  isSaved,
  copiedShare,
  onToggleSave,
  onShare,
}: ProductDetailStageProps) {
  const [listPopoverOpen, setListPopoverOpen] = useState(false);
  const images = getProductImages(product);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const imageSrc = images[selectedIndex] ?? images[0];
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setIsImageLoading(false);
    } else {
      setIsImageLoading(true);
    }
  }, [imageSrc]);

  const isTransformed = zoom !== 1 || rotation % 360 !== 0 || pan.x !== 0 || pan.y !== 0;

  const handleZoomIn = () => setZoom((z) => Math.min(3, +(z + 0.5).toFixed(2)));
  const handleZoomOut = () =>
    setZoom((z) => {
      const next = Math.max(1, +(z - 0.5).toFixed(2));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  const handleRotateLeft = () => setRotation((r) => r - 90);
  const handleRotateRight = () => setRotation((r) => r + 90);
  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || zoom <= 1) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handlePointerUp = () => setIsDragging(false);

  const closePreview = () => {
    setIsPreviewOpen(false);
    handleReset();
  };

  useEffect(() => {
    if (!isPreviewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePreview();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPreviewOpen]);

  return (
    <div>
      {/* Breadcrumb */}
      <nav
        className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#4A5E52] sm:mb-4 sm:text-[13px]"
        aria-label="Breadcrumb"
      >
        <Link href={ROUTES.home} className="transition hover:text-[#0A5C2B]">
          Home
        </Link>
        <ChevronRightIcon className="h-3.5 w-3.5 text-[#8AA093]" />
        <Link
          href={ROUTES.store.root}
          className="transition hover:text-[#0A5C2B]"
        >
          Explore Store
        </Link>
        <ChevronRightIcon className="h-3.5 w-3.5 text-[#8AA093]" />
        <Link
          href={ROUTES.store.root}
          className="transition hover:text-[#0A5C2B]"
        >
          {product.category}
        </Link>
        <ChevronRightIcon className="h-3.5 w-3.5 text-[#8AA093]" />
        <span className="truncate font-bold text-[#14261B]" aria-current="page">
          {product.name}
        </span>
      </nav>

      {/* Product Stage + Left-Side Multi-Image Thumbnails */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-stretch">
        {images.length > 1 && (
          <div
            className="flex gap-2 overflow-x-auto pb-1 sm:w-[76px] sm:shrink-0 sm:flex-col sm:overflow-y-auto sm:pb-0"
            aria-label="Product images"
          >
            {images.map((src, idx) => {
              const isActive = idx === selectedIndex;
              return (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-label={`View image ${idx + 1} of ${images.length}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border bg-white p-1.5 transition sm:h-[76px] sm:w-[76px] ${
                    isActive
                      ? "border-[#00843A] ring-2 ring-[#00843A]/20"
                      : "border-[#E6EEE9] hover:border-[#8AA093]"
                  }`}
                >
                  <img
                    src={src}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="h-full w-full object-contain mix-blend-multiply"
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Large Product Stage (501.3 x 567.2 on desktop) */}
        <div className="relative flex min-h-[300px] w-full flex-1 items-center justify-center overflow-hidden rounded-[20px] border border-[#E6EEE9] bg-[radial-gradient(circle_at_center,#FFFFFF_0%,#F4F7F5_100%)] p-5 sm:min-h-[420px] sm:rounded-[24px] sm:p-8 lg:min-h-[520px] xl:min-h-[567px]">
        {/* Top-Left: Veg Pill */}
        <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#DCE5DF] bg-white px-3 py-1 text-xs font-extrabold text-[#00843A] shadow-2xs">
          <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border border-[#00843A] bg-white">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00843A]" />
          </span>
          Veg
        </span>

        {/* Top-Right: Save & Share Buttons */}
        <div className="absolute right-4 top-4 z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setListPopoverOpen((prev) => !prev)}
            aria-label={
              isSaved
                ? `Manage ${product.name} in lists`
                : `Save ${product.name} to a list`
            }
            aria-pressed={isSaved}
            aria-expanded={listPopoverOpen}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[#E6EEE9] bg-white text-[#4A5E52] shadow-xs transition hover:scale-105 hover:text-[#E3262B]"
          >
            <svg
              viewBox="0 0 24 24"
              fill={isSaved ? "#E3262B" : "none"}
              stroke={isSaved ? "#E3262B" : "currentColor"}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-[18px] w-[18px]"
              aria-hidden="true"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
          </button>

          <FavoriteListPopover
            product={product}
            isOpen={listPopoverOpen}
            onClose={() => setListPopoverOpen(false)}
          />

          <button
            type="button"
            onClick={onShare}
            aria-label="Share product"
            title={copiedShare ? "Link copied!" : "Share product"}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[#E6EEE9] bg-white text-[#4A5E52] shadow-xs transition hover:scale-105 hover:text-[#00843A]"
          >
            {copiedShare ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="#00843A"
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-[18px] w-[18px]"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-[18px] w-[18px]"
                aria-hidden="true"
              >
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
                <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
              </svg>
            )}
          </button>
        </div>

        {/* High-res Product Image (click to open preview) */}
        {isImageLoading && (
          <div
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
            aria-label="Loading product image"
          >
            <svg
              viewBox="0 0 48 48"
              className="h-16 w-16 animate-spin text-[#4A5E52]"
              aria-hidden="true"
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <rect
                  key={i}
                  x="22.5"
                  y="4"
                  width="3"
                  height="10"
                  rx="1.5"
                  fill="currentColor"
                  opacity={(i + 1) / 12}
                  transform={`rotate(${i * 30} 24 24)`}
                />
              ))}
            </svg>
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            handleReset();
            setIsPreviewOpen(true);
          }}
          aria-label={`Preview ${product.name} image`}
          className="flex h-full w-full cursor-zoom-in items-center justify-center focus:outline-none"
        >
          <img
            ref={imgRef}
            src={imageSrc}
            alt={product.name}
            onLoad={() => setIsImageLoading(false)}
            onError={() => setIsImageLoading(false)}
            className={`max-h-[340px] w-auto max-w-[82%] object-contain mix-blend-multiply transition-all duration-300 hover:scale-[1.03] ${
              isImageLoading ? "opacity-0" : "opacity-100"
            }`}
          />
        </button>
        </div>
      </div>

      {/* Fullscreen Image Preview Modal */}
      {isPreviewOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} image preview`}
          onClick={closePreview}
        >
          <button
            type="button"
            onClick={closePreview}
            aria-label="Close preview"
            className="absolute right-4 top-4 z-10 grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-white/90 text-[#14261B] shadow-md transition hover:bg-white"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`flex max-h-[80vh] max-w-[90vw] items-center justify-center overflow-hidden rounded-2xl bg-white p-6 select-none ${
              zoom > 1 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : ""
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={imageSrc}
              alt={product.name}
              draggable={false}
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
              }}
              className="max-h-[70vh] w-auto max-w-full object-contain transition-transform duration-200 ease-out"
            />
          </div>

          <div
            className="mt-4 flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 1}
              aria-label="Zoom out"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-[#4A5E52] transition hover:bg-[#F1F6F3] hover:text-[#0A5C2B] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                <line x1="8" y1="11" x2="14" y2="11" />
              </svg>
            </button>
            <span className="min-w-[44px] text-center text-xs font-bold text-[#14261B]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= 3}
              aria-label="Zoom in"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-[#4A5E52] transition hover:bg-[#F1F6F3] hover:text-[#0A5C2B] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                <line x1="11" y1="8" x2="11" y2="14" />
                <line x1="8" y1="11" x2="14" y2="11" />
              </svg>
            </button>
            <span className="mx-0.5 h-4 w-px bg-[#E6EEE9]" aria-hidden="true" />
            <button
              type="button"
              onClick={handleRotateLeft}
              aria-label="Rotate left"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-[#4A5E52] transition hover:bg-[#F1F6F3] hover:text-[#0A5C2B]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleRotateRight}
              aria-label="Rotate right"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-[#4A5E52] transition hover:bg-[#F1F6F3] hover:text-[#0A5C2B]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

