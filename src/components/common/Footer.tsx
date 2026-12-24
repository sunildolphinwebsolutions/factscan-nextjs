import Link from "next/link";
import { ROUTES } from "@/lib/routes";

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

const EXPLORE_LINKS: FooterLink[] = [
  { label: "Explore Store", href: ROUTES.store.root },
  { label: "My Basket", href: ROUTES.store.basket },
  { label: "Brands", href: `${ROUTES.home}#trusted` },
  { label: "Learn", href: `${ROUTES.home}#daily-nutrition-guide` },
  { label: "Trust centre", href: `${ROUTES.home}#independent` },
  {
    label: "Community",
    href: "https://factsscan.com/factsscan-community/",
    external: true,
  },
  {
    label: "For Brands",
    href: "https://factsscan.com/collaborations/",
    external: true,
  },
];

const COMPANY_LINKS = [
  { label: "About Us", href: "https://factsscan.com/about-us/" },
  { label: "Collaborations", href: "https://factsscan.com/collaborations/" },
  { label: "Investor", href: "https://factsscan.com/investor/" },
  { label: "Contact Us", href: "https://factsscan.com/contact-us/" },
];

const RESOURCE_LINKS = [
  { label: "Blog", href: "https://factsscan.com/blog/" },
  { label: "Community", href: "https://factsscan.com/factsscan-community/" },
  { label: "Guides", href: "https://factsscan.com/video-guides/" },
];

const LEGAL_LINKS = [
  { label: "Terms & Conditions", href: "https://factsscan.com/terms-condition/" },
  { label: "Privacy Policy", href: "https://factsscan.com/privacy-policy/" },
  {
    label: "Review & Appeals",
    href: "https://factsscan.com/review-appeals-mechanism/",
  },
  { label: "Remove Account", href: "https://factsscan.com/remove-account/" },
];

export default function Footer() {
  return (
    <footer className="w-full border-t border-[#E6EFE9] bg-white px-5 pt-12 pb-8 sm:px-10 sm:pt-14 sm:pb-10 lg:px-16 lg:pt-16">
      <div className="mx-auto max-w-[1200px]">
        {/* Brand on its own row until xl, then beside the links. Link columns:
            2 per row on phones, 4 from md, so labels never get squeezed. */}
        <div className="grid grid-cols-1 gap-10 xl:grid-cols-[minmax(280px,1.4fr)_3fr] xl:gap-12">
          {/* Brand Column */}
          <div>
            <Link
              href={ROUTES.home}
              className="inline-block focus:outline-none"
              aria-label="FactsScan, See Beyond the Label"
            >
              <img
                src="/factsscan-logo.png"
                alt="FactsScan, See Beyond the Label"
                width={187}
                height={56}
                className="h-14 w-auto object-contain"
              />
            </Link>

            <p className="fs-p-body mt-[14px] max-w-[420px] text-[#4A5E52] xl:max-w-[306px]">
              FactsScan is India&apos;s 1st AI-powered food intelligence
              platform, helping you understand ingredients, nutrition, and
              processing levels.
            </p>

            {/* Social Icons */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href="https://www.instagram.com/facts_scan/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#DCE8E0] bg-white text-[#0A5C2B] transition-colors hover:border-[#00843A] hover:bg-[#00843A] hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
              </a>

              <a
                href="https://www.facebook.com/profile.php?id=61563585490665"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#DCE8E0] bg-white text-[#0A5C2B] transition-colors hover:border-[#00843A] hover:bg-[#00843A] hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                >
                  <path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v6h4v-6h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8Z" />
                </svg>
              </a>

              <a
                href="https://www.youtube.com/@Facts_Scan"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="group flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#DCE8E0] bg-white text-[#0A5C2B] transition-colors hover:border-[#00843A] hover:bg-[#00843A] hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                >
                  <rect
                    x="2"
                    y="5"
                    width="20"
                    height="14"
                    rx="4"
                    fill="currentColor"
                  />
                  <path
                    d="M10 9l5 3-5 3Z"
                    className="fill-white transition-colors group-hover:fill-[#00843A]"
                  />
                </svg>
              </a>

              <a
                href="https://x.com/factsScanapp"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#DCE8E0] bg-white text-[#0A5C2B] transition-colors hover:border-[#00843A] hover:bg-[#00843A] hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="h-[17px] w-[17px]"
                  aria-hidden="true"
                >
                  <path d="M4 4l16 16M20 4L4 20" />
                </svg>
              </a>

              <a
                href="https://www.linkedin.com/company/factsscan/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#DCE8E0] bg-white text-[#0A5C2B] transition-colors hover:border-[#00843A] hover:bg-[#00843A] hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                >
                  <rect x="3" y="9" width="4" height="12" />
                  <circle cx="5" cy="5" r="2" />
                  <path d="M10 9h4v2c.6-1.2 2-2.2 4-2.2 3 0 4 2 4 5V21h-4v-6.5c0-1.5-.5-2.5-1.9-2.5S14 13 14 14.5V21h-4Z" />
                </svg>
              </a>
            </div>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-4 md:gap-x-8"
          >
          {/* Explore */}
          <div>
            <h4 className="mb-3 text-[15px] font-bold text-[#14261B] sm:text-[16px]">
              Explore
            </h4>
            <ul className="space-y-2.5 text-[15px] leading-[1.35] text-[#4A5E52] sm:space-y-3 sm:text-[16px]">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-[#0A5C2B]"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-[#0A5C2B]"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="mb-3 text-[15px] font-bold text-[#14261B] sm:text-[16px]">
              Company
            </h4>
            <ul className="space-y-2.5 text-[15px] leading-[1.35] text-[#4A5E52] sm:space-y-3 sm:text-[16px]">
              {COMPANY_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#0A5C2B]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="mb-3 text-[15px] font-bold text-[#14261B] sm:text-[16px]">
              Resources
            </h4>
            <ul className="space-y-2.5 text-[15px] leading-[1.35] text-[#4A5E52] sm:space-y-3 sm:text-[16px]">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#0A5C2B]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Trust */}
          <div>
            <h4 className="mb-3 text-[15px] font-bold text-[#14261B] sm:text-[16px]">
              Legal &amp; Trust
            </h4>
            <ul className="space-y-2.5 text-[15px] leading-[1.35] text-[#4A5E52] sm:space-y-3 sm:text-[16px]">
              {LEGAL_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#0A5C2B]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          </nav>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#E6EFE9] pt-6 text-[13.5px] text-[#4A5E52] sm:mt-12 sm:text-[14.08px] md:flex-row md:items-center md:gap-6">
          <span>© 2026 FactsScan. All Rights Reserved.</span>
          <span>
            Made in India. Products in the story and examples are made up.
          </span>
        </div>
      </div>
    </footer>
  );
}

