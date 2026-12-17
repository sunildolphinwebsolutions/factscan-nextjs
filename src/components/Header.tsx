"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import FactsScanLogo from "./FactsScanLogo";

export interface HeaderNavItem {
  id: string;
  label: string;
  href: string;
  badge?: string | null;
  isDefaultActive?: boolean;
  order: number;
}

export interface HeaderConfig {
  announcement: {
    text: string;
    linkText: string;
    linkHref: string;
    backgroundColor: string;
    textColor: string;
  };
  brand: {
    namePrefix: string;
    nameHighlight: string;
    tagline: string;
    href: string;
  };
  navItems: HeaderNavItem[];
  actions: {
    language: {
      label: string;
      ariaLabel: string;
    };
    cart: {
      count: number;
      href: string;
      ariaLabel: string;
    };
    notifications: {
      hasUnread: boolean;
      count: number;
      ariaLabel: string;
    };
    cta: {
      label: string;
      href: string;
      backgroundColor: string;
      textColor: string;
    };
  };
}

const DEFAULT_HEADER_CONFIG: HeaderConfig = {
  announcement: {
    text: "Get FactsScan Pro free for 1 month, with Personalisation features.",
    linkText: "See plans",
    linkHref: "/plans",
    backgroundColor: "#007A37",
    textColor: "#FFFFFF",
  },
  brand: {
    namePrefix: "Facts",
    nameHighlight: "Scan",
    tagline: "See Beyond the Label",
    href: "/",
  },
  navItems: [
    {
      id: "home",
      label: "Home",
      href: "/",
      badge: null,
      isDefaultActive: true,
      order: 1,
    },
    {
      id: "explore-store",
      label: "Explore Store",
      href: "/store",
      badge: "New",
      isDefaultActive: false,
      order: 2,
    },
    {
      id: "pro",
      label: "Pro",
      href: "/plans",
      badge: null,
      isDefaultActive: false,
      order: 3,
    },
  ],
  actions: {
    language: { label: "हिं", ariaLabel: "Switch language" },
    cart: { count: 0, href: "/cart", ariaLabel: "Basket" },
    notifications: { hasUnread: true, count: 1, ariaLabel: "Notifications" },
    cta: {
      label: "Get the app",
      href: "/get-app",
      backgroundColor: "#007A37",
      textColor: "#FFFFFF",
    },
  },
};

export default function Header() {
  const pathname = usePathname();
  const config = DEFAULT_HEADER_CONFIG;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lang, setLang] = useState<"en" | "hi">("en");

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const sortedNavItems = [...config.navItems].sort((a, b) => a.order - b.order);

  const isNavItemActive = (item: HeaderNavItem) => {
    if (pathname === item.href) return true;
    if (pathname === "/" && item.isDefaultActive) return true;
    return false;
  };

  return (
    <header
      className="sticky top-0 z-50 w-full bg-white"
    >
      {/* Top Announcement Bar */}
      <div
        className="w-full px-3 py-1.5 text-center text-[12px] leading-snug sm:px-4 sm:py-2 sm:text-[13px]"
        style={{
          backgroundColor: config.announcement.backgroundColor,
          color: config.announcement.textColor,
        }}
      >
        <p className="mx-auto max-w-7xl font-normal">
          {config.announcement.text}{" "}
          <Link
            href={config.announcement.linkHref}
            className="font-semibold underline underline-offset-2 hover:opacity-90"
          >
            {config.announcement.linkText}
          </Link>
        </p>
      </div>

      {/* Main Navigation Bar */}
      <div className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex h-[62px] max-w-[1280px] items-center justify-between gap-2 px-3 sm:h-[70px] sm:gap-4 sm:px-6 lg:px-8">
          {/* Left: Brand Logo */}
          <FactsScanLogo
            namePrefix={config.brand.namePrefix}
            nameHighlight={config.brand.nameHighlight}
            tagline={config.brand.tagline}
            href={config.brand.href}
          />

          {/* Center: Dynamic Navigation Links (Static mock fallback when backend unavailable) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden h-full min-w-0 items-center gap-5 xl:flex 2xl:gap-7"
          >
            {sortedNavItems.map((item) => {
                const active = isNavItemActive(item);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={`relative flex h-full items-center gap-1.5 text-[14px] whitespace-nowrap transition-colors 2xl:text-[14.5px] ${active
                        ? "font-semibold text-[#007A37]"
                        : "font-medium text-[#111827] hover:text-[#007A37]"
                      }`}
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="inline-flex items-center rounded-full bg-[#FFC800] px-2 py-[2px] text-[10.5px] font-semibold leading-none text-[#111827]">
                        {item.badge}
                      </span>
                    )}
                    {active && (
                      <span
                        className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-[#007A37]"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}
          </nav>

          {/* Right: Search, Log in & Sign up */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Search Icon Button */}
            <Link
              href="/store"
              aria-label="Search"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111827] transition hover:border-[#007A37]/40 hover:bg-[#F0FDF4] hover:text-[#007A37] sm:h-10 sm:w-10"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </Link>

            {/* Log in Button */}
            <Link
              href="/login"
              className="hidden items-center justify-center rounded-full border-[1.5px] border-[#007A37] bg-white px-5 py-2 text-[13.5px] font-semibold text-[#007A37] whitespace-nowrap transition hover:bg-[#F0FDF4] sm:inline-flex xl:px-6 xl:text-[14px]"
            >
              Log in
            </Link>

            {/* Sign up Button */}
            <Link
              href="/signup"
              className="hidden items-center justify-center rounded-full bg-[#007A37] px-5 py-2 text-[13.5px] font-semibold text-white whitespace-nowrap transition hover:opacity-90 sm:inline-flex xl:px-6 xl:text-[14px]"
            >
              Sign up
            </Link>

            {/* Mobile / Tablet Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111827] sm:h-10 sm:w-10 xl:hidden"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                {mobileMenuOpen ? (
                  <path d="M6 6L18 18M6 18L18 6" />
                ) : (
                  <path d="M4 7H20M4 12H20M4 17H20" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="max-h-[calc(100dvh-106px)] overflow-y-auto border-t border-[#E5E7EB] bg-white px-4 py-3 shadow-lg sm:px-6 xl:hidden"
          >
            <div className="mx-auto flex max-w-[1280px] flex-col gap-1">
              {sortedNavItems.map((item) => {
                  const active = isNavItemActive(item);
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-[15px] ${active
                          ? "bg-[#ECFDF5] font-semibold text-[#007A37]"
                          : "font-medium text-[#111827] hover:bg-[#F9FAFB]"
                        }`}
                    >
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="rounded-full bg-[#FFC800] px-2 py-0.5 text-[11px] font-semibold text-[#111827]">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              <Link
                href={config.actions.cta.href}
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 flex items-center justify-center rounded-full px-5 py-2.5 text-[14px] font-semibold sm:hidden"
                style={{
                  backgroundColor: config.actions.cta.backgroundColor,
                  color: config.actions.cta.textColor,
                }}
              >
                {config.actions.cta.label}
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

