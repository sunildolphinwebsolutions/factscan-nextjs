import Link from "next/link";

interface FactsScanLogoProps {
  namePrefix?: string;
  nameHighlight?: string;
  tagline?: string;
  href?: string;
  imgClassName?: string;
}

export default function FactsScanLogo({
  namePrefix = "Facts",
  nameHighlight = "Scan",
  tagline = "See Beyond the Label",
  href = "/",
  imgClassName = "h-8 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02] sm:h-11 lg:h-12",
}: FactsScanLogoProps) {
  return (
    <Link
      href={href}
      className="flex shrink-0 items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#007A37]/50 focus-visible:ring-offset-2 rounded-lg"
      aria-label={`${namePrefix}${nameHighlight} - ${tagline}`}
    >
      <img
        src="/factsscan-logo.png"
        alt={`${namePrefix}${nameHighlight} - ${tagline}`}
        className={imgClassName}
      />
    </Link>
  );
}
