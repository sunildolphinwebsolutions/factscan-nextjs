import Image from "next/image";
import Link from "next/link";

interface FactsScanLogoProps {
  namePrefix?: string;
  nameHighlight?: string;
  tagline?: string;
  href?: string;
  imgClassName?: string;
  /** Shows the PRO+ badge next to the logo. */
  isPremium?: boolean;
}

export default function FactsScanLogo({
  namePrefix = "Facts",
  nameHighlight = "Scan",
  tagline = "See Beyond the Label",
  href = "/",
  imgClassName = "h-8 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02] sm:h-11 lg:h-12",
  isPremium = false,
}: FactsScanLogoProps) {
  return (
    <Link
      href={href}
      className="flex shrink-0 items-center gap-1.5 group sm:gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#007A37]/50 focus-visible:ring-offset-2 rounded-lg"
      aria-label={`${namePrefix}${nameHighlight}${isPremium ? " Pro+" : ""} - ${tagline}`}
    >
      <img
        src="/factsscan-logo.png"
        alt={`${namePrefix}${nameHighlight} - ${tagline}`}
        className={imgClassName}
      />
      {isPremium && (
        <Image
          src="/images/subscription/pro-plus-badge.png"
          alt=""
          width={166}
          height={58}
          loading="eager"
          className="h-4 w-auto sm:h-[18px] lg:h-5"
        />
      )}
    </Link>
  );
}
