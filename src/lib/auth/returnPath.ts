import { ROUTES } from "@/lib/routes";

/** Query parameter of `/login` and `/onboarding`: the page to open afterwards. */
const RETURN_PARAM = "next";

/** Only used to parse relative paths; never requested. */
const PARSE_BASE = "http://internal.invalid";

/** Pages that are part of logging in, so never a page to return to. */
const AUTH_PAGES: readonly string[] = [ROUTES.login, ROUTES.onboarding];

export function isAuthPage(pathname: string): boolean {
  return AUTH_PAGES.includes(pathname);
}

/**
 * The page to open after login / onboarding. Accepts only paths on this site
 * (the value comes from the URL, so it could point anywhere); otherwise home.
 */
export function getReturnPath(params: URLSearchParams): string {
  const value = params.get(RETURN_PARAM);
  if (!value?.startsWith("/")) return ROUTES.home;
  try {
    const url = new URL(value, PARSE_BASE);
    const isAllowed =
      url.origin === PARSE_BASE &&
      !url.pathname.startsWith("//") &&
      !url.pathname.startsWith("/api/") &&
      !isAuthPage(url.pathname);
    return isAllowed ? `${url.pathname}${url.search}${url.hash}` : ROUTES.home;
  } catch {
    return ROUTES.home;
  }
}

function withReturnPath(page: string, returnPath: string): string {
  if (returnPath === ROUTES.home) return page;
  return `${page}?${new URLSearchParams({ [RETURN_PARAM]: returnPath })}`;
}

/** `/login`, remembering the page the user was on. */
export function buildLoginPath(returnPath: string): string {
  return withReturnPath(ROUTES.login, returnPath);
}

/** `/onboarding`, remembering the page the user was on. */
export function buildOnboardingPath(returnPath: string): string {
  return withReturnPath(ROUTES.onboarding, returnPath);
}
