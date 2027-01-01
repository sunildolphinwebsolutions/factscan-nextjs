import Image from "next/image";

const BADGES = [
  {
    id: "appStore",
    src: "/images/store-badges/app-store-badge.svg",
    alt: "Download on the App Store",
    width: 138,
    height: 47,
  },
  {
    id: "googlePlay",
    src: "/images/store-badges/google-play-badge.svg",
    alt: "Get it on Google Play",
    width: 157,
    height: 47,
  },
] as const;

interface StoreBadgesProps {
  appStoreUrl: string;
  googlePlayUrl: string;
  /** Classes of the row that holds both badges. */
  className?: string;
  /** Height of the badges; the width follows from the artwork. */
  badgeClassName?: string;
}

export default function StoreBadges({
  appStoreUrl,
  googlePlayUrl,
  className = "",
  badgeClassName = "h-11",
}: StoreBadgesProps) {
  const urls = { appStore: appStoreUrl, googlePlay: googlePlayUrl };

  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {BADGES.map(({ id, src, alt, width, height }) => {
        const url = urls[id];
        const externalProps = url.startsWith("http")
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {};

        return (
          <a
            key={id}
            href={url}
            className="inline-flex shrink-0 rounded-lg transition hover:-translate-y-0.5 hover:opacity-90"
            {...externalProps}
          >
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              className={`w-auto max-w-none ${badgeClassName}`}
            />
          </a>
        );
      })}
    </div>
  );
}
