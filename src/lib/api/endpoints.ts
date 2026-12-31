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
  customer: {
    /** The logged-in customer (name, photo, health profile basics). */
    profile: `${WEB_API}/customer/profile`,
    /** The logged-in customer's saved lists with item counts. */
    lists: `${WEB_API}/customer/lists`,
    /** Products of one customer list, with paging. */
    listItems: (listId: number | string) =>
      `${WEB_API}/customer/lists/items/${listId}`,
    /** Better options for C/D/E graded products of one customer list. */
    listRecommendations: (listId: number | string) =>
      `${WEB_API}/customer/lists/recommendations/${listId}`,
    /** Create a new customer list (max 10). */
    createList: `${WEB_API}/customer/create/list`,
    /** Add one or more products to one or more customer lists. */
    addListItems: `${WEB_API}/customer/add/list-item`,
    /** Remove one or more items from customer lists by list item id. */
    removeListItems: `${WEB_API}/customer/remove/list-item`,
    /** Delete a customer list and everything in it (cannot delete the default favourite list). */
    removeList: (listId: number | string) =>
      `${WEB_API}/customer/remove/list/${listId}`,
  },
  onboarding: {
    info: `${WEB_API}/customer/personalisation/onboardinginfo`,
    /** Called only by this site's `/api/onboarding/save` route (it also completes the login). */
    save: `${WEB_API}/customer/personalisation/save`,
    allergies: `${WEB_API}/customer/allergies`,
    /** The saved health profile, for the edit page. */
    summary: `${WEB_API}/customer/personalisation/summary`,
    /** Called only by this site's `/api/auth/profile` route (it also updates the customer cookie). */
    editProfile: `${WEB_API}/customer/edit/profile`,
  },
  subscription: {
    plans: `${WEB_API}/subscription/plans`,
    proContent: `${WEB_API}/subscription/pro-content`,
    createCheckoutSession: `${WEB_API}/subscription/create-checkout-session`,
    verifyPayment: `${WEB_API}/subscription/verify-payment`,
    cancel: `${WEB_API}/subscription/cancel`,
    /** The current plan alone, including free Pro access. */
    currentPlan: `${WEB_API}/subscription/current-plan`,
    /** The current plan and all payments, grouped by year. */
    history: `${WEB_API}/subscription/history`,
  },
  backend: {
    health: "/health",
    items: "/api/items",
  },
  exploreStore: {
    index: `${WEB_API}/explore-store`,
    productFilter: `${WEB_API}/explore-store/product/filter`,
    productDetail: (productId: string | number) =>
      `${WEB_API}/explore-store/products/${productId}`,
    /** One brand and its products; takes the product filter parameters. */
    brand: (brandId: number) => `${WEB_API}/explore-store/brands/${brandId}`,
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
    profile: "/api/auth/profile",
  },
  onboarding: {
    save: "/api/onboarding/save",
  },
} as const;

/**
 * Backend paths the proxy refuses because they must go through this site's
 * `/api/auth/*` routes, which manage the httpOnly cookies: verify-otp returns
 * the token (it must never reach browser JavaScript), and logout must clear
 * the cookies together with revoking the token, and the personalisation save
 * must turn the pending login into a full one, and edit-profile must update the
 * customer cookie. Without leading slash.
 */
export const PROXY_BLOCKED_PATHS: readonly string[] = [
  API_ENDPOINTS.auth.verifyOtp,
  API_ENDPOINTS.auth.logout,
  API_ENDPOINTS.onboarding.save,
  API_ENDPOINTS.onboarding.editProfile,
].map((path) => path.replace(/^\//, ""));

/**
 * The only backend paths the proxy forwards while onboarding is pending (the
 * name and the final save have their own routes). Without leading slash.
 */
export const ONBOARDING_ALLOWED_PATHS: readonly string[] = [
  API_ENDPOINTS.onboarding.info,
  API_ENDPOINTS.onboarding.allergies,
].map((path) => path.replace(/^\//, ""));
