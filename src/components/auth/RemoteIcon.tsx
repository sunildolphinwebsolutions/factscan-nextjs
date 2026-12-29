"use client";

import { useState } from "react";

interface RemoteIconProps {
  src: string | null | undefined;
  className?: string;
}

/**
 * Decorative icon from a backend URL. Renders nothing when there is no URL
 * or the image fails to load, instead of the browser's broken-image icon.
 * Plain `<img>`: the backend image host changes per environment, so
 * `next/image` would need every host in `remotePatterns`.
 */
export default function RemoteIcon({ src, className = "" }: RemoteIconProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (!src || failedSrc === src) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
