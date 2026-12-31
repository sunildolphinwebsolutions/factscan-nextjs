import { NextResponse, type NextRequest } from "next/server";
import { getRequestAuthState } from "@/lib/auth/cookies";
import {
  buildOnboardingPath,
  buildLoginPath,
  getReturnPath,
  isAuthPage,
} from "@/lib/auth/returnPath";
import { ROUTES } from "@/lib/routes";

const LOGIN_REQUIRED_PAGES: readonly string[] = [
  ROUTES.personalisation,
  ROUTES.mySubscription,
];

function redirectTo(path: string, request: NextRequest): NextResponse {
  const response = NextResponse.redirect(new URL(path, request.url));
  // Depends on the cookies, so it must never be reused for a later visit.
  response.headers.set("cache-control", "no-store");
  return response;
}

/**
 * Makes onboarding mandatory on the server: while it is pending, every page
 * redirects to `/onboarding`, so there is nothing to reveal by editing the
 * page in DevTools. Guests and fully logged-in customers browse normally, but
 * `/login` is for guests only and `/onboarding` for pending customers only.
 * `LOGIN_REQUIRED_PAGES` need a login, so guests go to `/login` first.
 * API calls are checked in `/api/proxy`, not here.
 */
export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const { status } = getRequestAuthState(request);

  if (status === "onboarding") {
    if (pathname === ROUTES.onboarding) return NextResponse.next();
    const returnPath = isAuthPage(pathname)
      ? getReturnPath(searchParams)
      : `${pathname}${search}`;
    return redirectTo(buildOnboardingPath(returnPath), request);
  }

  if (status === "guest" && LOGIN_REQUIRED_PAGES.includes(pathname)) {
    return redirectTo(buildLoginPath(`${pathname}${search}`), request);
  }

  const isWrongAuthPage =
    status === "guest" ? pathname === ROUTES.onboarding : isAuthPage(pathname);
  if (isWrongAuthPage) return redirectTo(getReturnPath(searchParams), request);

  return NextResponse.next();
}

export const config = {
  // Pages only: skip the API, Next.js internals and static files.
  matcher: [
    "/((?!api/|_next/|.*\\.(?:png|jpe?g|webp|avif|gif|svg|ico|txt|xml|json|webmanifest|woff2?|glb|gltf|mp4|webm)$).*)",
  ],
};
