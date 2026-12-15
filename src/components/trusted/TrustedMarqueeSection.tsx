interface MediaItem {
  label: string;
  href: string;
}

const MEDIA_ITEMS: MediaItem[] = [
  {
    label: "The Times of India",
    href: "https://factsscan.com/wp-content/uploads/2026/10/FactsScan-Featured-in-The-Times-of-India.pdf",
  },
  {
    label: "NITI Aayog Frontier Tech",
    href: "https://frontiertech.niti.gov.in/story/helping-indians-eat-healthier-the-app-that-demystified-food-labels-in-its-first-year/",
  },
  {
    label: "NIH PubMed Central",
    href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13053941/",
  },
  {
    label: "CBI, Govt. of the Netherlands",
    href: "https://www.cbi.eu/market-information/natural-food-additives/which-trends-offer-opportunities",
  },
  {
    label: "Divya Bhaskar",
    href: "https://www.divyabhaskar.co.in/magazine/madhurima/news/why-check-whether-packaged-food-is-harmful-to-health-or-not-135698793.html",
  },
  {
    label: "VTV",
    href: "https://www.instagram.com/reels/DTLDSHvgufQ/",
  },
  {
    label: "Akila",
    href: "https://www.instagram.com/p/DLPQtSNiHbk/?img_index=1",
  },
  {
    label: "Vindhya First",
    href: "https://vindhyafirst.com/health-2/health-why-is-it-important-to-read-food-labels-learn-the-right-way-and-its-benefits/",
  },
  {
    label: "Care Health Insurance",
    href: "https://www.careinsurance.com/blog/health-insurance-articles/smart-guide-to-reading-nutrition-labels-for-healthy-choices",
  },
];

export default function TrustedMarqueeSection() {
  return (
    <section
      id="trusted"
      className="w-full border-t border-[#E6EFE9] bg-white py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-10 lg:px-16">
        <h2 className="fs-h2-marquee mb-6 text-center text-[#0A5C2B] sm:mb-[28px]">
          Trusted by Media, Government &amp; Health Organisations
        </h2>
      </div>

      {/* Infinite Marquee (pauses on hover) */}
      <div
        className="fs-marquee-wrapper relative w-full overflow-hidden py-1"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
        }}
      >
        <div className="fs-marquee-track">
          {MEDIA_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-[12px] bg-[#EBF7EF] px-4 text-sm font-bold text-[#0A5C2B] transition-colors hover:bg-[#DCF0E3] sm:h-[56px] sm:rounded-[14px] sm:px-6 sm:text-[16.8px]"
            >
              {item.label}
            </a>
          ))}

          {MEDIA_ITEMS.map((item) => (
            <a
              key={`dup-${item.label}`}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-hidden="true"
              tabIndex={-1}
              className="inline-flex h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-[12px] bg-[#EBF7EF] px-4 text-sm font-bold text-[#0A5C2B] transition-colors hover:bg-[#DCF0E3] sm:h-[56px] sm:rounded-[14px] sm:px-6 sm:text-[16.8px]"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

