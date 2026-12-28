<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Temporary development shortcuts (must be fixed before production)

The Razorpay Pro subscription flow (see `Pro_Subscription_Payment_flow.md`) was built before website OTP login and the "My subscription" status API existed. The items below are **temporary**. Replace or remove each one during real development, and keep this list up to date as items are added or fixed.

- **Dev Bearer token in `.env`:** `API_DEV_BEARER_TOKEN` is server-only (never `NEXT_PUBLIC_`). `getRequestAuthToken()` in `src/lib/auth/server.ts` falls back to it when there is no `factscan_token` cookie, and `/api/proxy` sends the result as `Authorization: Bearer`. **Fix:** once OTP login is live, set the token in an httpOnly cookie (`HttpOnly; Secure; SameSite=Lax; Path=/`) from a Route Handler / Server Action, delete the env fallback, and revoke the test token on the backend.
- **"Logged in" = dev token present:** `/api/auth/session` (used by `useAuthSession`) returns `isAuthenticated: true` while the dev token is set, so the login step before checkout is skipped. When not authenticated, `useProCheckout` only shows a "Please log in" toast. **Fix:** open the login modal there and continue checkout with the selected plan after login. On 401 `forceLogout`, clear the cookie (currently the hook only shows a toast and refetches the session).
- **Mock login / auth store:** `src/components/LoginModal.tsx` and `src/store/useAuthStore.ts` call no APIs and keep the profile in localStorage. **Fix:** wire them to the OTP login APIs, and never store the token in localStorage.
- **Temporary "Cancel subscription" panel on the plans page:** `src/components/subscription/CancelSubscriptionPanel.tsx`, shown on the plans page to every authenticated user because there is no account page or subscription status API yet. Its confirm text uses a generic expiry unless one is known from this visit. **Fix:** move it to the account / "My subscription" page, show it only for active website (Razorpay) subscriptions, and use the real `expiryDate`.
- **403 "Please complete registration":** shown as a message in the summary box only, with no redirect. **Fix:** send the user to the real complete-profile flow once it exists.
- **No support contact:** verify-payment error texts say "contact FactsScan support" with no link. **Fix:** add the real support email / page.
- **Authenticated calls need the proxy:** the Bearer token is only added by `/api/proxy`, so `NEXT_PUBLIC_USE_DIRECT_API=true` does not work for checkout/verify/cancel. Keep the proxy for auth calls.
