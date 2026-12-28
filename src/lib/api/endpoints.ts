/**
 * Central registry of backend API endpoint paths.
 * Keep paths relative to the backend root so they work through both
 * the Next.js proxy (`/api/proxy/...`) and direct requests.
 */

/** Prefix of the backend's website API. Change it here to move every web endpoint. */
const WEB_API = "/api/web";

export const API_ENDPOINTS = {
  auth: {
    consents: `${WEB_API}/customer/consents`,
    register: `${WEB_API}/auth/register`,
    /** Called only by this site's `/api/auth/verify-otp` route (it returns the token). */
    verifyOtp: `${WEB_API}/auth/verify-otp`,
    /** Called only by this site's `/api/auth/logout` route (it also clears the cookies). */
    logout: `${WEB_API}/auth/logout`,
  },
  subscription: {
    plans: `${WEB_API}/subscription/plans`,
    proContent: `${WEB_API}/subscription/pro-content`,
    createCheckoutSession: `${WEB_API}/subscription/create-checkout-session`,
    verifyPayment: `${WEB_API}/subscription/verify-payment`,
    cancel: `${WEB_API}/subscription/cancel`,
  },
  backend: {
    health: "/health",
    items: "/api/items",
  },
} as const;

/**
 * This site's own Route Handlers (call them with `baseURL: ""`, not through
 * the proxy). They handle the httpOnly auth cookies.
 */
export const APP_API_ROUTES = {
  auth: {
    session: "/api/auth/session",
    verifyOtp: "/api/auth/verify-otp",
    logout: "/api/auth/logout",
  },
} as const;

/**
 * Backend paths the proxy refuses because they must go through this site's
 * `/api/auth/*` routes, which manage the httpOnly cookies: verify-otp returns
 * the token (it must never reach browser JavaScript), and logout must clear
 * the cookies together with revoking the token. Without leading slash.
 */
export const PROXY_BLOCKED_PATHS: readonly string[] = [
  API_ENDPOINTS.auth.verifyOtp,
  API_ENDPOINTS.auth.logout,
].map((path) => path.replace(/^\//, ""));
