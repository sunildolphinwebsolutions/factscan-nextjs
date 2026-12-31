"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, CreditCard, Heart, LogOut, SlidersHorizontal } from "lucide-react";
import FactsScanLogo from "./FactsScanLogo";
import HeaderSearch from "./HeaderSearch";
import RemoteIcon from "@/components/auth/RemoteIcon";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useSyncGuestFavorites } from "@/hooks/useSyncGuestFavorites";
import { useCurrentPlan } from "@/hooks/useCurrentPlan";
import { useCustomerProfile } from "@/hooks/useCustomerProfile";
import { buildLoginPath, buildOnboardingPath } from "@/lib/auth/returnPath";
import { useLogout } from "@/hooks/useLogout";
import { ROUTES } from "@/lib/routes";
import { formatMobileForDisplay } from "@/lib/auth/validation";

/** localStorage key of the old mock auth store, which kept the profile there. */
const LEGACY_AUTH_STORAGE_KEY = "factscan-auth-store";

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
    cart: { count: 0, href: "/store/basket", ariaLabel: "My Basket" },
    notifications: { hasUnread: true, count: 1, ariaLabel: "Notifications" },
    cta: {
      label: "Get the app",
      href: "/get-app",
      backgroundColor: "#007A37",
      textColor: "#FFFFFF",
    },
  },
};

function renderMobileNavIcon(id: string) {
  if (id === "home") {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
      </svg>
    );
  }
  if (id === "explore-store") {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 9 4.5 4h15L21 9" />
        <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
        <path d="M5 12v8h14v-8" />
      </svg>
    );
  }
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3 9.5 9.5 3 12l6.5 2.5L12 21l2.5-6.5L21 12l-6.5-2.5L12 3Z" />
    </svg>
  );
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const config = DEFAULT_HEADER_CONFIG;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  const inlineSearchRef = useRef<HTMLInputElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const { isAuthenticated, onboardingCompleted } = useAuthSession();
  useSyncGuestFavorites();
  const { name: customerName, mobile, photoUrl } = useCustomerProfile();
  const { currentPlan } = useCurrentPlan();
  const { logout, isLoggingOut } = useLogout();

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => setMounted(true));
    // The profile now lives in an httpOnly cookie; drop the old local copy.
    try {
      window.localStorage.removeItem(LEGACY_AUTH_STORAGE_KEY);
    } catch {
      // Storage unavailable (e.g. privacy mode): nothing to clean up.
    }
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const rafId = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Global keyboard shortcut: `/` or `Ctrl+K` / `Cmd+K` focuses search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isCmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
      const isSlash = e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey;

      if (isCmdK || (isSlash && !isEditableTarget(e.target))) {
        e.preventDefault();
        setMobileMenuOpen(false);
        setProfileMenuOpen(false);
        if (window.matchMedia("(min-width: 1280px)").matches) {
          inlineSearchRef.current?.focus();
        } else {
          setSearchOpen(true);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen && !searchOpen && !profileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setSearchOpen(false);
        setProfileMenuOpen(false);
      }
    };
    const mqMd = window.matchMedia("(min-width: 768px)");
    const onMdChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileMenuOpen(false);
    };
    const mqXl = window.matchMedia("(min-width: 1280px)");
    const onXlChange = (e: MediaQueryListEvent) => {
      if (e.matches) setSearchOpen(false);
    };
    const handlePointerDown = (e: MouseEvent) => {
      if (
        profileMenuOpen &&
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    mqMd.addEventListener("change", onMdChange);
    mqXl.addEventListener("change", onXlChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      mqMd.removeEventListener("change", onMdChange);
      mqXl.removeEventListener("change", onXlChange);
    };
  }, [mobileMenuOpen, searchOpen, profileMenuOpen]);

  const sortedNavItems = [...config.navItems].sort((a, b) => a.order - b.order);

  const isNavItemActive = (item: HeaderNavItem) => {
    if (item.href === "/") return pathname === "/";
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const loginHref = buildLoginPath(pathname);
  /** Also returns to the current filters, which the link itself cannot know. */
  const handleLoginNavigate = (e: { preventDefault: () => void }) => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    const { search } = window.location;
    if (!search) return;
    e.preventDefault();
    router.push(buildLoginPath(`${pathname}${search}`));
  };

  const handleLogout = () => {
    logout(() => {
      setProfileMenuOpen(false);
      setMobileMenuOpen(false);
    });
  };

  const isLoggedIn = mounted && isAuthenticated;
  const isPremium = isLoggedIn && (currentPlan?.is_premium ?? false);

  // Onboarding is mandatory. `src/proxy.ts` enforces it on every page request;
  // this covers a page shown without a request: by the browser's Back button, or
  // still open in another tab. A full page load, so pages
  // cached as a guest are dropped.
  const mustOnboard = isLoggedIn && !onboardingCompleted;
  useEffect(() => {
    if (!mustOnboard) return;
    const goToOnboarding = () => {
      const { pathname: path, search } = window.location;
      window.location.replace(buildOnboardingPath(`${path}${search}`));
    };
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) goToOnboarding();
    };
    goToOnboarding();
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [mustOnboard]);

  const mobileLabel = mobile ? formatMobileForDisplay(mobile) : "";
  const displayName = customerName || mobileLabel || "My account";
  const avatarContent = (
    <RemoteIcon
      src={photoUrl}
      className="h-full w-full object-cover"
      fallback={customerName?.charAt(0).toUpperCase() ?? "F"}
    />
  );

  return (
    <>
      {/* Mobile / Search Overlay Backdrop (kept outside <header> so header stays pure white) */}
      {(mobileMenuOpen || searchOpen) && (
        <button
          type="button"
          aria-label="Close overlay"
          onClick={() => {
            setMobileMenuOpen(false);
            setSearchOpen(false);
          }}
          className="fixed inset-0 z-40 cursor-default bg-[#0A2616]/35 backdrop-blur-[2px] xl:hidden"
        />
      )}

      <header
        className={`sticky top-0 z-50 w-full border-b bg-white transition-shadow duration-200 ${scrolled || mobileMenuOpen || searchOpen
          ? "border-[#DCE8E0] shadow-[0_6px_24px_rgba(10,92,43,0.10)]"
          : "border-[#E9F0EB]"
          }`}
      >
        {/* Slim Announcement Bar */}
        <div
          className="w-full px-3 py-1 text-center text-[11px] leading-tight sm:px-4 sm:py-1.5 sm:text-[12px]"
          style={{
            backgroundColor: config.announcement.backgroundColor,
            color: config.announcement.textColor,
          }}
        >
          <p className="mx-auto max-w-7xl font-medium">
            {config.announcement.text}{" "}
            <Link
              href={config.announcement.linkHref}
              className="font-bold underline decoration-white/60 underline-offset-2 transition hover:decoration-white"
            >
              {config.announcement.linkText} &rarr;
            </Link>
          </p>
        </div>

        {/* Single Compact Navigation Row */}
        <div className="relative mx-auto flex h-[54px] max-w-[1280px] items-center justify-between gap-3 bg-white px-3 sm:h-[60px] sm:px-6 lg:px-8">
          {/* Left: Logo + Inline Links */}
          <div className="flex min-w-0 items-center gap-5 lg:gap-7">
            <FactsScanLogo
              namePrefix={config.brand.namePrefix}
              nameHighlight={config.brand.nameHighlight}
              tagline={config.brand.tagline}
              href={config.brand.href}
              imgClassName="h-7 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02] sm:h-8 lg:h-9"
              isPremium={isPremium}
            />

            <span
              className="hidden h-5 w-px bg-[#E1EAE4] md:block"
              aria-hidden="true"
            />

            <nav
              aria-label="Primary Navigation"
              className="hidden h-[60px] items-center gap-5 md:flex lg:gap-7"
            >
              {sortedNavItems.map((item) => {
                const active = isNavItemActive(item);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex h-full items-center gap-1.5 text-[13.5px] whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#007A37]/40 focus-visible:outline-none lg:text-[14px] ${active
                      ? "font-bold text-[#007A37]"
                      : "font-medium text-[#374151] hover:text-[#007A37]"
                      }`}
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="inline-flex items-center rounded-full bg-[#FFC800] px-1.5 py-[2px] text-[9.5px] font-extrabold leading-none text-[#14261B] uppercase">
                        {item.badge}
                      </span>
                    )}
                    {active && (
                      <span
                        className="absolute right-0 bottom-0 left-0 h-[2.5px] rounded-t-full bg-[#007A37]"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Search + Auth / Profile + Mobile Toggle */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Inline Live Autocomplete Search Pill on Wide Screens (xl+) */}
            <HeaderSearch variant="inline" inputRef={inlineSearchRef} />

            {/* Search Icon Button (< xl) */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setProfileMenuOpen(false);
                setSearchOpen((prev) => !prev);
              }}
              aria-label="Search packaged foods"
              aria-expanded={searchOpen}
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:ring-2 focus-visible:ring-[#007A37]/40 focus-visible:outline-none xl:hidden ${searchOpen
                ? "border-[#007A37] bg-[#EDF8F1] text-[#007A37]"
                : "border-[#E0EAE3] bg-[#F5FAF7] text-[#0A5C2B] hover:border-[#007A37]/40 hover:bg-[#EDF8F1]"
                }`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7.5" />
                <path d="m20 20-3.8-3.8" />
              </svg>
            </button>

            {/* Authenticated Profile Dropdown OR Log in / Sign up Buttons */}
            {isLoggedIn ? (
              // Below sm the menu is positioned against the header row, so it
              // spans the screen instead of running off its left edge.
              <div ref={profileRef} className="sm:relative">
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setMobileMenuOpen(false);
                    setProfileMenuOpen((prev) => !prev);
                  }}
                  aria-label="Account menu"
                  aria-expanded={profileMenuOpen}
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#007A37] text-[17px] leading-none font-bold text-white ring-offset-2 ring-offset-white transition-shadow focus-visible:ring-2 focus-visible:ring-[#007A37] focus-visible:outline-none ${profileMenuOpen
                    ? "ring-2 ring-[#007A37]"
                    : "hover:ring-2 hover:ring-[#BFE3CC]"
                    }`}
                >
                  {avatarContent}
                </button>

                {profileMenuOpen && (
                  <div className="absolute top-full right-3 left-3 z-30 rounded-2xl border border-[#DCE8E0] bg-white shadow-[0_16px_40px_rgba(10,60,32,0.14),0_2px_6px_rgba(10,60,32,0.06)] sm:right-0 sm:left-auto sm:mt-2.5 sm:w-[280px]">
                    <div className="flex items-center gap-3 border-b border-[#E9F0EB] p-4">
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#007A37] text-[20px] leading-none font-bold text-white"
                      >
                        {avatarContent}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[15px] leading-[21px] font-bold text-[#14261B]">
                          {displayName}
                        </p>
                        {customerName && mobileLabel && (
                          <p className="text-[13px] leading-[18px] font-medium text-[#55695D]">
                            {mobileLabel}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-0.5 p-2">
                      <Link
                        href={ROUTES.personalisation}
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-3 rounded-[10px] py-2.5 pr-2 pl-2.5 transition-colors hover:bg-[#F2F9F5] focus-visible:ring-2 focus-visible:ring-[#007A37]/40 focus-visible:outline-none"
                      >
                        <SlidersHorizontal
                          size={20}
                          strokeWidth={1.9}
                          aria-hidden="true"
                          className="shrink-0 text-[#007A37]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] leading-5 font-semibold text-[#14261B]">
                            Edit personalisation
                          </span>
                          <span className="block text-[12.5px] leading-[17px] font-medium text-[#55695D]">
                            Diet, allergies and health goals
                          </span>
                        </span>
                        <ChevronRight
                          size={16}
                          aria-hidden="true"
                          className="shrink-0 text-[#7F9487]"
                        />
                      </Link>
                      <Link
                        href={ROUTES.mySubscription}
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-3 rounded-[10px] py-2.5 pr-2 pl-2.5 transition-colors hover:bg-[#F2F9F5] focus-visible:ring-2 focus-visible:ring-[#007A37]/40 focus-visible:outline-none"
                      >
                        <CreditCard
                          size={20}
                          strokeWidth={1.9}
                          aria-hidden="true"
                          className="shrink-0 text-[#007A37]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] leading-5 font-semibold text-[#14261B]">
                            My subscription
                          </span>
                          <span className="block text-[12.5px] leading-[17px] font-medium text-[#55695D]">
                            Plan and payment history
                          </span>
                        </span>
                        <ChevronRight
                          size={16}
                          aria-hidden="true"
                          className="shrink-0 text-[#7F9487]"
                        />
                      </Link>
                      <Link
                        href={ROUTES.favorites}
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-3 rounded-[10px] py-2.5 pr-2 pl-2.5 transition-colors hover:bg-[#F2F9F5] focus-visible:ring-2 focus-visible:ring-[#007A37]/40 focus-visible:outline-none"
                      >
                        <Heart
                          size={20}
                          strokeWidth={1.9}
                          aria-hidden="true"
                          className="shrink-0 text-[#007A37]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] leading-5 font-semibold text-[#14261B]">
                            My Favorites
                          </span>
                          <span className="block text-[12.5px] leading-[17px] font-medium text-[#55695D]">
                            Saved products & custom lists
                          </span>
                        </span>
                        <ChevronRight
                          size={16}
                          aria-hidden="true"
                          className="shrink-0 text-[#7F9487]"
                        />
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[10px] px-2.5 text-[14px] font-semibold text-[#374A3E] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C] focus-visible:ring-2 focus-visible:ring-[#007A37]/40 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
                      >
                        <LogOut
                          size={20}
                          strokeWidth={1.9}
                          aria-hidden="true"
                          className="shrink-0"
                        />
                        {isLoggingOut ? "Logging out…" : "Log out"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Log in Button (sm+) */}
                <Link
                  href={loginHref}
                  onNavigate={handleLoginNavigate}
                  className="hidden h-9 cursor-pointer items-center justify-center rounded-full px-3.5 text-[13.5px] font-semibold whitespace-nowrap text-[#1F2937] transition-colors hover:bg-[#F2F8F4] hover:text-[#007A37] focus-visible:ring-2 focus-visible:ring-[#007A37]/40 focus-visible:outline-none sm:inline-flex"
                >
                  Log in
                </Link>

                {/* Sign up Button (sm+) */}
                <Link
                  href={loginHref}
                  onNavigate={handleLoginNavigate}
                  className="hidden h-9 cursor-pointer items-center justify-center rounded-full bg-[#007A37] px-4 text-[13.5px] font-semibold whitespace-nowrap text-white shadow-[0_2px_10px_rgba(0,122,55,0.22)] transition-all hover:bg-[#00662E] focus-visible:ring-2 focus-visible:ring-[#007A37]/50 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.98] sm:inline-flex lg:px-5"
                >
                  Sign up
                </Link>
              </>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setProfileMenuOpen(false);
                setMobileMenuOpen((prev) => !prev);
              }}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:ring-2 focus-visible:ring-[#007A37]/40 focus-visible:outline-none md:hidden ${mobileMenuOpen
                ? "border-[#007A37] bg-[#EDF8F1] text-[#007A37]"
                : "border-[#E0EAE3] bg-[#F5FAF7] text-[#14261B] hover:border-[#007A37]/40 hover:bg-[#EDF8F1]"
                }`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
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

        {/* Overlay Live Search Bar (< xl) */}
        {searchOpen && (
          <div className="absolute top-full right-0 left-0 z-20 rounded-b-2xl border-b border-[#DCE8E0] bg-white px-3 py-3 shadow-[0_18px_40px_rgba(10,92,43,0.16)] sm:px-6 xl:hidden">
            <HeaderSearch
              variant="overlay"
              autoFocus
              onNavigate={() => setSearchOpen(false)}
            />
          </div>
        )}

        {/* Mobile Slide-Down Drawer (< md) */}
        <div
          id="mobile-nav-drawer"
          aria-hidden={!mobileMenuOpen}
          className={`absolute top-full right-0 left-0 z-20 rounded-b-[20px] border-b border-[#DCE8E0] bg-white shadow-[0_22px_50px_rgba(10,92,43,0.18)] transition-[opacity,transform,visibility] duration-200 ease-out md:hidden ${mobileMenuOpen
            ? "visible pointer-events-auto translate-y-0 opacity-100"
            : "invisible pointer-events-none -translate-y-2 opacity-0"
            }`}
        >
          <nav
            aria-label="Mobile Navigation"
            className="max-h-[calc(100dvh-90px)] overflow-y-auto px-3 pt-3 pb-3.5 sm:px-5 sm:pb-4"
          >
            <div className="flex flex-col gap-1.5">
              {sortedNavItems.map((item) => {
                const active = isNavItemActive(item);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-2.5 py-2 text-[14.5px] transition-all ${active
                      ? "border-[#CBE7D4] bg-[#EDF8F1] font-bold text-[#007A37] shadow-[0_1px_2px_rgba(0,122,55,0.06)]"
                      : "border-transparent font-semibold text-[#1F2937] hover:bg-[#F5FAF7] hover:text-[#007A37]"
                      }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors ${active
                          ? "bg-[#007A37] text-white shadow-[0_2px_8px_rgba(0,122,55,0.28)]"
                          : "bg-[#F3F8F5] text-[#4A5E52]"
                          }`}
                      >
                        {renderMobileNavIcon(item.id)}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>

                    <span className="flex shrink-0 items-center gap-2">
                      {item.badge && (
                        <span className="rounded-full bg-[#FFC800] px-2 py-0.5 text-[10px] font-extrabold text-[#14261B] uppercase shadow-2xs">
                          {item.badge}
                        </span>
                      )}
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className={active ? "text-[#007A37]" : "text-[#9EB0A5]"}
                      >
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </span>
                  </Link>
                );
              })}
            </div>

            {!isLoggedIn && (
              <div className="mt-3 flex items-center gap-2.5 border-t border-[#ECF2EE] pt-3 sm:hidden">
                <Link
                  href={loginHref}
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onNavigate={handleLoginNavigate}
                  className="flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full border border-[#DCE8E0] bg-white text-[13.5px] font-semibold text-[#0A5C2B] transition hover:border-[#007A37] hover:bg-[#F5FAF7]"
                >
                  Log in
                </Link>
                <Link
                  href={loginHref}
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onNavigate={handleLoginNavigate}
                  className="flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full bg-[#007A37] text-[13.5px] font-semibold text-white shadow-[0_2px_10px_rgba(0,122,55,0.22)] transition hover:bg-[#00662E]"
                >
                  Sign up
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>
    </>
  );
}
