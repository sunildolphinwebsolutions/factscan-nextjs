import { NextResponse, type NextRequest } from "next/server";
import { getRequestAuthState } from "@/lib/auth/cookies";
import {
  buildOnboardingPath,
  getOnboardingReturnPath,
} from "@/lib/onboarding/returnPath";
import { ROUTES } from "@/lib/routes";

function redirectTo(path: string, request: NextRequest): NextResponse {
  const response = NextResponse.redirect(new URL(path, request.url));
  // Depends on the cookies, so it must never be reused for a later visit.
  response.headers.set("cache-control", "no-store");
  return response;
}

/**
 * Makes onboarding mandatory on the server: while it is pending, every page
 * redirects to `/onboarding`, so there is nothing to reveal by editing the
 * page in DevTools. Guests and fully logged-in customers browse normally.
 * API calls are checked in `/api/proxy`, not here.
 */
export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const isPending = getRequestAuthState(request).status === "onboarding";
  const isOnboardingPage = pathname === ROUTES.onboarding;

  if (isPending && !isOnboardingPage) {
    return redirectTo(buildOnboardingPath(`${pathname}${search}`), request);
  }
  if (!isPending && isOnboardingPage) {
    return redirectTo(getOnboardingReturnPath(searchParams), request);
  }
  return NextResponse.next();
}

export const config = {
  // Pages only: skip the API, Next.js internals and static files.
  matcher: [
    "/((?!api/|_next/|.*\\.(?:png|jpe?g|webp|avif|gif|svg|ico|txt|xml|json|webmanifest|woff2?|glb|gltf|mp4|webm)$).*)",
  ],
};
