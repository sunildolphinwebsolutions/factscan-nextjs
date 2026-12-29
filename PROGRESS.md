# Progress

A running log of what changed in this project, newest first. Every agent and
developer updates it after each task or code change (see `AGENTS.md`).
Open temporary shortcuts that must be fixed before production are listed in
`AGENTS.md`, not here.

## Current status

- **Website OTP login (phase 1): done.** Consent check → send OTP → verify OTP,
  with the token in an httpOnly cookie.
- **Logout: done.** Revokes the token on the backend
  (`POST /api/web/auth/logout`), clears the auth cookies and cached data, and
  goes to the home page.
- **Onboarding enforced on the server: done (this site).** Own `/onboarding`
  page; every other page redirects there until it is saved. The backend does
  not enforce it yet (see `AGENTS.md`).
- **Dynamic onboarding: done.** Mandatory after login until saved: name
  (edit/profile) → 8 API-driven steps → location or state → save → complete
  screen from the save response. Custom allergies included.
- **Header name after onboarding: done.** The name step saves through
  `/api/auth/profile`, which also rewrites the customer cookie.
- **Explore Store API: partly done.** Store page, product filter and product
  detail use the API; some sections still use mock data (see `AGENTS.md`).
- **Next phase:** "Resend code", referral API.
- **Razorpay Pro subscription:** built (see `Pro_Subscription_Payment_flow.md`);
  now uses the real login instead of the dev token.

---

## 2026-12-29

### Changed: onboarding is a page enforced by the server, not a modal
- Hiding the modal in DevTools (`display: none`) used to open the whole site.
- New `src/proxy.ts`: while onboarding is pending, every page redirects to
  `/onboarding?next=<page>`. Guests still browse freely.
- The token is stored as `factscan_pending_token` until the save succeeds, so
  deleting cookies only makes the visitor a guest. Old pending logins work.
- `/api/proxy` answers 403 (`onboardingRequired`) while pending, except for the
  onboarding calls.
- New full-screen split page (`components/onboarding`): mascot and a message
  per step on the left (desktop only), the existing steps on the right, no
  site header / footer, visible "Log out".
- Answers survive a refresh (`lib/onboarding/draft.ts`, `sessionStorage`, this
  tab and customer only); removed after the save and on logout.
- After finishing, the user returns to the page they logged in from.
- Removed the onboarding code from `LoginModal`.

### Verified (onboarding page)
- `tsc`, `next build`, eslint (no new errors) and headless Chrome against a
  production build with a mocked backend: redirects, API 403, hidden page,
  Back button, refresh, full flow to the save, logout, old cookies, unsafe
  `next` values, desktop / mobile / short screens.
- Not tested against the real backend, or with location allowed (only denied).

### Fixed: Explore Store against the real API
- Non-Veg sent `nonveg`, which the API rejects; it now sends `nvg`.
- Allergens use the API's names. `treenut` was silently ignored, so nothing
  was filtered out.
- Products without a score show "Not rated yet" instead of grade C, 0/100
  (`isUnscored`): cards, most scanned, product page, share text, FAQ.
- New `VegMark`: shows veg / non-veg from the API; every product used to be
  marked vegetarian. No mark when the diet is unknown.
- Banner buttons (`resolveBannerLink`): API filter URLs apply the filters on
  the page, `/pro` opens `/subscription`; they used to lead to a 404.
- Allergen and unrated-product types match the real response.

### Verified (real API)
- Live API: sorting, pages, diet, allergen, nutrition and category filters,
  banners, one rated and one unrated product (10 headless Chrome checks).
- `tsc`, eslint (no errors in the store files), `next build` and the mocked
  regression checks pass.

### Added earlier, logged now: Explore Store API (merged from `sunil-dev`)
- Store page, product filter (server pagination, category tree) and product
  detail read from `/api/web/explore-store`.

### Modified: Explore Store code aligned with the project conventions
- `endpoints.ts`: store paths use the shared `WEB_API` prefix.
- `exploreStore.service.ts`: the hand-written query string is replaced by the
  `params` option of `apiGet` (which now accepts arrays); typed query key.
- `exploreStoreMappers.ts`: one shared mapper builds complete products (no
  `as unknown as` casts); ngrok images use `isNgrokUrl` / `API_PROXY_PREFIX`;
  `.ngrok.dev` added to the known ngrok hosts.
- Removed unused code and props from `StorePromoSlider`.

### Fixed: Explore Store
- Sort "Grade E–A" sent `asc_grade`; it now sends `desc_grade`.
- Featured and top categories always filtered as level 1; they now send their
  own level.
- Changing a filter on page 2+ no longer sends an extra request for the old
  page (also fixes the eslint `set-state-in-effect` error).
- Product counts show the API total, not the number on the current page.
- A product that fails to load shows an error with "Try again" instead of a
  fake "Loading product..." with grade A.
- Products without an image use the default image instead of an empty `src`.

### Verified (Explore Store)
- `tsc` and `next build` pass; no eslint errors in the changed files.
- 18 headless Chrome checks pass on the production build with mocked API
  responses (list, sort, pages, category levels, images, detail, error state).
- The real backend was offline for this part; tested later (see above).

---

## 2026-12-28

### Fixed: header name after the onboarding name step
- New route `/api/auth/profile` (POST): checks the name (2–60 characters,
  spaces collapsed), calls `POST customer/edit/profile` (JSON) with the
  Bearer token from the httpOnly cookie, then rewrites the `factscan_customer`
  cookie with the new name, so the header keeps it after a reload. If that
  cookie is missing, only the backend is updated (the cookie is rebuilt at the
  next login).
- `useOnboarding.saveName` now calls that route and updates the cached
  session, so the header changes immediately.
- The proxy refuses `customer/edit/profile`, so the name and the cookie always
  change together.
- Name limits moved to `src/lib/auth/validation.ts`
  (`PROFILE_NAME_MIN_LENGTH` / `MAX_LENGTH`, `normalizeProfileName`), shared by
  the name step and the route; new `setSessionCustomerCookie` in
  `src/lib/auth/server.ts`; type `UpdateProfileResult`.
- Removed the "Header name not refreshed" item from the `AGENTS.md` shortcuts.

### Verified (header name)
- `tsc` passes; eslint clean on the changed files.
- curl: `/api/auth/profile` returns 401 without login, 422 for a too-short
  name, passes the backend's 401 `{ forceLogout: true }` through without
  setting a cookie; the proxy refuses the edit-profile path (404).
- Browser test (mocked responses): the header shows the new name right after
  the name step; the other 24 onboarding checks still pass.
- Not yet tested: a successful real backend reply (that the rewritten cookie
  keeps the name after a reload with a real login).

### Added: dynamic onboarding (personalisation API)
- **Step data** from `GET customer/personalisation/onboardinginfo`: titles,
  descriptions, options, images, colours and min / max for gender, age,
  height, weight, activity, health conditions / goals, diet, allergies and
  state. Types in `src/types/onboarding.ts`; calls in
  `src/services/onboarding.service.ts`; hook `useOnboarding`.
- **Flow** (`src/components/auth/OnboardingFlow.tsx`, rendered by
  `LoginModal`): name → gender → age → height → weight → activity → health
  priority → diet → allergies → location → save → complete → referral.
- **Name:** `POST customer/edit/profile` `{ name }` (JSON) on Submit;
  pre-filled with the current name and shown every time onboarding starts.
- **Age / DOB:** one is required; typing a birthdate (`DD/MM/YYYY`) sets and
  shows the age. `dob` is sent only when entered, as `DD/MM/YYYY`.
- **Height / weight:** limits from the API's `cm` / `kg` options; height is
  always sent in cm (FT is only a display of the same value).
- **Activity:** required. **Health:** optional; options follow the API's
  `incompatible` lists (with today's data: one choice in total); sent as id
  strings, `""` when skipped. **Diet:** required; `sub_diet` is not sent.
- **Allergies:** `GET customer/allergies` (starts with the `selected` ones);
  "Other" opens "Write Other Allergies" (chips; a typed name that matches a
  listed allergen selects it instead). Saved with `POST customer/allergies`
  `{ SelectedAllergyIDs, NewAllergyNames }`, always sent (empty lists clear
  the old selection).
- **Location:** after Finish, the location popup. Allowed → `latitude` /
  `longitude` (6 decimals), no state. Denied / failed → new "Select Your
  State" step (searchable dropdown, required), sends the state label, no
  coordinates. `location` is never sent.
- **Save:** `POST customer/personalisation/save` (JSON, `action: "create"`)
  through the new `/api/onboarding/save` route, which validates the body and
  removes the onboarding cookie on success. The proxy refuses that path.
  On failure: toast, the user stays on the step with a "Retry" button; a
  retry with unchanged allergies does not call the allergies API again.
- **Complete screen** built only from the save response (title,
  description, `nutrition_summary`, `health_profile_disclaimer`); the local
  nutrition calculation was removed.
- **Mandatory onboarding:** `factscan_onboarding_pending` httpOnly cookie
  (set at verify, cleared by the save route and by logout);
  `/api/auth/session` returns `onboardingCompleted`. The Header reopens the
  modal on the onboarding steps on every page / reload while it is `false`.
  During onboarding there is no close button, backdrop click or Escape; the
  only way out is "Log out" (top right of every step). A 401 /
  `forceLogout` during onboarding logs out and closes the modal.
- Checkout started before login resumes only after onboarding is finished.
- New components: `OnboardingFlow`, `SignupStateStep`, `CustomAllergyPopup`,
  `OnboardingExitButton`, `RemoteIcon` (hides backend images that fail to
  load). Helpers in `src/lib/onboarding/` (DOB, health selection, states,
  payload validation).

### Modified
- All step components take their texts / options from the API; progress bar
  is 8 steps (allergies now shows it too).
- `LoginModal`: static onboarding state removed; new `forceOnboarding` prop.
- `AGENTS.md` shortcuts: removed "Onboarding is UI-only"; added header name
  refresh, onboarding cookie, static referral popup, gender emoji.

### Verified (onboarding)
- `tsc` passes; eslint clean on the changed files apart from the existing
  `setMounted` error in `LoginModal` and `<img>` warnings.
- curl against the dev server: `/api/onboarding/save` returns 401 without
  login, 422 for invalid bodies (missing fields, both coordinates and state,
  DOB not matching age), passes the backend's 401 `{ forceLogout: true }`
  through without clearing the cookie; the proxy refuses the save path
  (404); the session reports `onboardingCompleted: false` with the cookie;
  logout clears all three cookies.
- Browser test (Playwright, backend responses mocked with the sample data,
  24 checks): onboarding opens on page load and after reload; cannot be
  closed; name / allergies / save payloads exactly as specified for both
  "location allowed" and "denied → state" paths; incompatible health options;
  DOB → age; failed save → Retry without re-sending allergies; complete
  screen; modal closes after the referral popup and does not reopen; no
  onboarding without the pending cookie.
- Not yet tested against the real backend (the real save, allergies and
  edit-profile endpoints, real image URLs) or with a real logged-in number.

### Modified: consent checkboxes
- `SignupConsentStep`: the checkboxes in the consent dialog no longer show an
  icon next to the label. The checkbox `icon` from the API is ignored there;
  the main icon and the card icons are unchanged.
- `SignupConsentStep`: removed the hint under the checkboxes ("Please tick all
  the boxes above to continue." / "Thank you. You can continue now."). The
  Continue button still stays disabled until every required box is ticked.
- Consent accordion: only one item is open at a time, and the first item is
  open when the dialog appears. Opening another item closes the previous one;
  clicking the open item closes it. `LoginModal` now keeps one open key
  (`openConsentKey`) instead of a map; `SignupConsentStep` takes
  `expandedKey` instead of `expandedKeys`.
- Consent accordion opens and closes smoothly (300 ms ease-in-out height and
  fade, via `grid-template-rows` 0fr ↔ 1fr; the chevron rotates in step).
  Panels stay in the DOM and closed ones are `inert`; no animation when the
  user prefers reduced motion.
- Verified: `tsc` passes; eslint clean apart from an existing error in
  `LoginModal` (`setMounted` called inside the open/close effect, already in
  the code before this change). Not checked in the browser.

### Added: backend logout
- `/api/auth/logout` now calls `POST /api/web/auth/logout` with the Bearer
  token from the httpOnly cookie (no body, 5 s timeout), then clears the
  `factscan_token` / `factscan_customer` cookies.
- Decision: the cookies are always cleared, whatever the backend answers. A
  401 (token already invalid) counts as success; other failures are logged on
  the server only.
- `API_ENDPOINTS.auth.logout`; the proxy now refuses that path too, so logout
  always goes through `/api/auth/logout` and the cookies are cleared with it.
- `useLogout`: after logout, drops every cached React Query result except the
  (now logged-out) session, and redirects to `/` with `router.replace`.
  `clearExpiredSession` (401 / `forceLogout` during checkout) also drops the
  cached data, without redirecting.
- Decision: the basket and explore stores in localStorage are left as they are
  (demo data, not linked to the account).
- Removed the "No backend logout" item from the `AGENTS.md` shortcuts list.

### Verified (logout)
- `tsc` passes; eslint clean on the changed files.
- curl against the dev server: logout with no cookie and with a fake token
  both return 200 and clear both cookies; the session then reports logged
  out; `POST /api/proxy/api/web/auth/logout` returns 404.
- The real backend endpoint returns 401 `{ forceLogout: true }` for an invalid
  token (handled as success).
- Not yet tested: logout with a real logged-in token (that the backend
  actually revokes it), and the redirect / cache clearing in the browser.

### Added
- `PROGRESS.md` (this file), plus a rule in `AGENTS.md` that it must be updated
  after every task or code change.
- `WEB_API` constant (`/api/web`) in `src/lib/api/endpoints.ts`; all backend
  web endpoints are built from it.

### Added: OTP login and consent (phase 1)
- **Consent check** (`POST /api/web/customer/consents`): runs before every OTP
  request. When `isvisibleconsentpopup` is `true`, the consent dialog is shown,
  built from the API response (title, subtitle, icons, cards, checkboxes,
  sorted by `sortOrder`). Checkboxes always start unticked; every required box
  must be ticked before the OTP is sent. Checkbox values are never sent to any
  API.
- **Send OTP** (`POST /api/web/auth/register`) with
  `privacy_policy: "yes"`, `otp_type: "loginOrCreate"`.
- **Verify OTP** through this site's `/api/auth/verify-otp` route, which calls
  `POST /api/web/auth/verify-otp` (`is_notification: "1"`, 4-digit numeric
  OTP), stores the token in the httpOnly `factscan_token` cookie and a
  display-only customer in `factscan_customer`, and returns the customer
  without the token.
- **Logout** route `/api/auth/logout` (clears both cookies).
- Types for all auth payloads and responses: `src/types/auth.ts`.
- Global response envelope helpers `apiSuccess` / `apiFailure` /
  `apiFailureFromError` in `src/lib/api/response.ts`, used by every Route
  Handler.
- Hooks: `useOtpLogin`, `useLogout`; store `useAuthModalStore` (open the login
  modal from anywhere).
- Helpers: `src/lib/auth/consent.ts`, `src/lib/auth/validation.ts`.
- Toasts for OTP sent, login success, logout and every API error; loading
  states on Send OTP, Continue and Verify.
- Dependency: `lucide-react` (consent icons, spinners).

### Modified
- `LoginModal`: one flow for login and signup; after verify, shows the
  existing onboarding steps only when `onboarding_completed` is `false`.
- `SignupConsentStep`: renders from the API instead of static data.
- `Header`: user comes from `/api/auth/session` (`useAuthSession`); real
  logout.
- `/api/auth/session`: returns `{ isAuthenticated, customer }`.
- `/api/proxy`: uses the shared envelope helpers; refuses the verify-otp path
  so the token never reaches browser JavaScript.
- `useProCheckout`: opens the login modal when logged out and resumes checkout
  with the selected plan after login; on 401 / `forceLogout` clears the
  session.
- `.env.example`, `AGENTS.md` temporary-shortcuts list.

### Removed
- `API_DEV_BEARER_TOKEN` fallback in `src/lib/auth/server.ts`
  (remove it from `.env` and revoke the test token on the backend).
- `src/store/useAuthStore.ts` (mock login that kept the profile in
  localStorage); the old localStorage copy is cleared on page load.

### Verified
- `tsc` passes; no new lint errors.
- Route checks: session, verify-otp input validation (400/422), proxy block
  (404), logout cookie clearing.
- Browser test (mocked APIs): the consent dialog cannot be bypassed via
  DevTools (removing `disabled`, setting `checked`, fake events, direct form
  submit, Enter key); ticking both boxes normally sends the OTP exactly once.
- Not yet tested end to end with a real number and the real backend.

## Earlier (from git history)

- 2026-12-24: Razorpay Pro subscription checkout and cancellation; layout
  refinements on product detail, store and home sections.
- 2026-12-23: Diet and allergen icons; backend service hooks.
- 2026-12-22: Header with responsive navigation and search.
