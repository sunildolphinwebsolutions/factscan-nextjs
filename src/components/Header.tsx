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

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const DEFAULT_SHELL_CONFIG: Omit<HeaderConfig, "navItems"> = {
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
  const [config, setConfig] = useState<HeaderConfig>({
    ...DEFAULT_SHELL_CONFIG,
    navItems: [],
  });
  const [loadingNav, setLoadingNav] = useState(true);
  const [navError, setNavError] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lang, setLang] = useState<"en" | "hi">("en");

  useEffect(() => {
    let cancelled = false;

    async function fetchHeaderConfig() {
      try {
        const res = await fetch(`${API_URL}/api/header`, {
          cache: "no-store",
        });
        if (!res.ok) {
          if (!cancelled) setNavError(true);
          return;
        }
        const data = (await res.json()) as HeaderConfig;
        if (!cancelled && Array.isArray(data?.navItems)) {
          setConfig(data);
          setNavError(false);
        }
      } catch {
        if (!cancelled) setNavError(true);
      } finally {
        if (!cancelled) setLoadingNav(false);
      }
    }

    void fetchHeaderConfig();
    return () => {
      cancelled = true;
    };
  }, []);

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
      data-nav-source={navError ? "error" : loadingNav ? "loading" : "backend"}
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

          {/* Center: Dynamic Navigation Links (Backend Only) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden h-full min-w-0 items-center gap-5 xl:flex 2xl:gap-7"
          >
            {loadingNav ? (
              <div className="flex items-center gap-5" aria-hidden="true">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="h-4 w-16 animate-pulse rounded bg-gray-200"
                  />
                ))}
              </div>
            ) : navError ? (
              <span className="truncate text-xs text-red-600">
                Navigation unavailable (backend/DB disconnected)
              </span>
            ) : (
              sortedNavItems.map((item) => {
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
              })
            )}
          </nav>

          {/* Right: Action Buttons & CTA */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Language Toggle Button */}
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}
              aria-label={config.actions.language.ariaLabel}
              title={lang === "en" ? "Switch to Hindi" : "Switch to English"}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-2.5 text-[11px] font-semibold text-[#374151] shadow-2xs transition hover:border-[#007A37]/40 hover:bg-[#F0FDF4] hover:text-[#007A37] sm:h-9 sm:gap-1.5 sm:px-3 sm:text-xs"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m5 8 6 6" />
                <path d="m4 14 6-6 2-3" />
                <path d="M2 5h12" />
                <path d="M7 2h1" />
                <path d="m22 22-5-10-5 10" />
                <path d="M14 18h6" />
              </svg>
              <span>{lang === "en" ? config.actions.language.label : "EN"}</span>
            </button>

            {/* Basket / Cart Button */}
            <Link
              href={config.actions.cart.href}
              aria-label={config.actions.cart.ariaLabel}
              className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#374151] shadow-2xs transition hover:border-[#007A37]/40 hover:bg-[#F0FDF4] hover:text-[#007A37] sm:h-9 sm:w-9"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="8" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
              </svg>
              {config.actions.cart.count > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#007A37] px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {config.actions.cart.count}
                </span>
              )}
            </Link>

            {/* Notification Bell Button */}
            <button
              type="button"
              aria-label={config.actions.notifications.ariaLabel}
              className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#374151] shadow-2xs transition hover:border-[#007A37]/40 hover:bg-[#F0FDF4] hover:text-[#007A37] sm:h-9 sm:w-9"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
              {config.actions.notifications.hasUnread && (
                <span
                  className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-white"
                  aria-hidden="true"
                />
              )}
            </button>

            {/* Primary CTA Button */}
            <Link
              href={config.actions.cta.href}
              className="hidden items-center justify-center rounded-full px-4 py-2 text-[13.5px] font-semibold whitespace-nowrap transition hover:opacity-90 sm:inline-flex xl:px-6 xl:py-2.5 xl:text-[14px]"
              style={{
                backgroundColor: config.actions.cta.backgroundColor,
                color: config.actions.cta.textColor,
              }}
            >
              {config.actions.cta.label}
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
              {loadingNav ? (
                <div className="flex flex-col gap-2 py-2" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <span
                      key={idx}
                      className="h-9 w-full animate-pulse rounded-lg bg-gray-100"
                    />
                  ))}
                </div>
              ) : navError ? (
                <span className="px-3 py-2 text-xs text-red-600">
                  Navigation unavailable (backend/DB disconnected)
                </span>
              ) : (
                sortedNavItems.map((item) => {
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
                })
              )}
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

