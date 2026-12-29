import { ROUTES } from "@/lib/routes";

/** Query parameter of `/onboarding`: the page to open once it is finished. */
const RETURN_PARAM = "next";

/** Only used to parse relative paths; never requested. */
const PARSE_BASE = "http://internal.invalid";

/**
 * The page to open after onboarding. Accepts only paths on this site (the
 * value comes from the URL, so it could point anywhere); otherwise home.
 */
export function getOnboardingReturnPath(params: URLSearchParams): string {
  const value = params.get(RETURN_PARAM);
  if (!value?.startsWith("/")) return ROUTES.home;
  try {
    const url = new URL(value, PARSE_BASE);
    const isAllowed =
      url.origin === PARSE_BASE &&
      !url.pathname.startsWith("//") &&
      !url.pathname.startsWith("/api/") &&
      url.pathname !== ROUTES.onboarding;
    return isAllowed ? `${url.pathname}${url.search}${url.hash}` : ROUTES.home;
  } catch {
    return ROUTES.home;
  }
}

/** `/onboarding`, remembering the page the user was on. */
export function buildOnboardingPath(returnPath: string): string {
  if (returnPath === ROUTES.home) return ROUTES.onboarding;
  return `${ROUTES.onboarding}?${new URLSearchParams({ [RETURN_PARAM]: returnPath })}`;
}
