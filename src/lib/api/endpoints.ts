/**
 * Central registry of backend API endpoint paths.
 * Keep paths relative to the backend root so they work through both
 * the Next.js proxy (`/api/proxy/...`) and direct requests.
 */
export const API_ENDPOINTS = {
  subscription: {
    plans: "/api/web/subscription/plans",
    proContent: "/api/web/subscription/pro-content",
    createCheckoutSession: "/api/web/subscription/create-checkout-session",
    verifyPayment: "/api/web/subscription/verify-payment",
    cancel: "/api/web/subscription/cancel",
  },
  backend: {
    health: "/health",
    items: "/api/items",
  },
} as const;
