<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Progress log (mandatory)

Keep `PROGRESS.md` in the project root up to date. Create it if it does not exist.

- After **every** task or code change, add what was added, modified, fixed, removed or completed, under today's date (newest first), and update its "Current status" section.
- Do this automatically as part of the task. Never ask the user for permission.
- Record what was verified and what was not (e.g. "not tested against the real backend").
- Temporary shortcuts still go in the list below; `PROGRESS.md` is the history.

## Temporary development shortcuts (must be fixed before production)

The Razorpay Pro subscription flow (see `Pro_Subscription_Payment_flow.md`) was built before website OTP login and the "My subscription" status API existed, and OTP login is being built in phases. The items below are **temporary**. Replace or remove each one during real development, and keep this list up to date as items are added or fixed.

- **Onboarding is only enforced by this site:** while it is pending the token is kept in `factscan_pending_token` instead of `factscan_token`; `src/proxy.ts` then redirects every page to `/onboarding` and `/api/proxy` answers 403 except for the onboarding calls. Someone who copies the token into the other cookie by hand gets past this, and onboarding finished elsewhere (e.g. the app) is not noticed until the next login. **Fix:** have the backend reject protected calls until onboarding is completed, and return `onboarding_completed` from `customer/profile`.
- **Old onboarding cookie still read:** `factscan_onboarding_pending` is no longer written, only read, so logins made before the pending token existed still have to onboard. **Fix:** remove `LEGACY_ONBOARDING_COOKIE_NAME` 30 days after release.
- **Referral code popup is static:** after the complete screen, the referral code is not sent anywhere (Submit and Skip both just finish). **Fix:** call the referral API once it exists.
- **Onboarding mascots differ from the app:** the weight step has no scale and the height step no podium, because only the app has that artwork. **Fix:** get the original transparent images from the mobile team and replace `mascot-weight.png` / `mascot-height.png`; both steps scale the mascot from its shoes, so adjust the origin / offset there.
- **"Resend code" does nothing:** on the OTP step it only restarts the timer. **Fix:** call `auth/register` again for the same number, without the consent check (next phase).
- **Customer cookie kept as a placeholder:** the header reads `GET customer/profile` through `useCustomerProfile`, but `factscan_customer` (httpOnly, display-only: id, name, mobile, image, isPremium) is still written at OTP verify and returned by `/api/auth/session`. It is shown until the profile loads or if it fails, so it can briefly show old values. The profile API has no `isPremium` or `onboarding_completed`. **Fix:** drop the cookie once the placeholder is not needed; ask the backend for the two fields when a feature needs them. Never use the cookie for access decisions.
- **Auth cookie lifetime is a guess:** 30 days (`AUTH_SESSION_MAX_AGE_SECONDS` in `src/lib/auth/server.ts`), because the backend does not send the token expiry. A 401 / `forceLogout` during checkout clears the cookies. **Fix:** match the backend token lifetime.
- **Payment history has no paging:** `subscription/history` returns every payment at once and `/profile/subscription` shows the first 10 of each year, with the rest behind "Show all". **Fix:** use paging once the backend has it.
- **Text expiry date still parsed:** "days left" uses `expiry_date_iso`, but falls back to reading the `expiry_date` text as Indian time (`parseBackendDate` in `src/lib/subscriptionDisplay.ts`), because the ISO fields are not deployed yet. **Fix:** remove the fallback once the backend has deployed them.
- **403 "Please complete registration":** shown as a message in the summary box only, with no redirect. **Fix:** send the user to the real complete-profile flow once it exists.
- **No support contact:** verify-payment error texts say "contact FactsScan support" with no link. **Fix:** add the real support email / page.
- **Store mixes API and mock data:** the store list, banners, categories and basic product details come from the API, but "most scanned" and "top categories" fall back to mock data when the API sends none, and My List / recently viewed / related products look products up in `mockData.ts` only, so saved API products do not appear there. **Fix:** use the API (e.g. `recommended_products`) and remove the mock fallbacks.
- **Header search and basket are mock only:** `HeaderSearch` suggestions and the whole `/store/basket` page use `mockData.ts` / `basketData.ts`; the header's quick filters set a `tag` that is never sent to the API, so they do not filter the store list. **Fix:** use the product filter API for suggestions and map the tags to API parameters; connect the basket once it has an API.
- **Grade colors are ours:** `GRADE_META_MAP` covers A–E, because the API sends no colors; any other grade is grey. **Fix:** add colors there if the backend adds grades.
- **Allergen filter keeps products without allergen data:** the API still returns them under e.g. "No milk". **Fix:** have the backend flag or exclude them; until then show a note.
- **Product barcode is invented:** `generateEan13` in `ProductWarningOctagons` makes a barcode from the product id, although the product detail API sends the real `barcode`. **Fix:** map and show the API value; hide the barcode when there is none.
- **Most scanned growth is always 0%:** the API sends no `growth_percent`, so `mapApiMostScannedToRanked` uses 0. **Fix:** hide it when missing.
- **Product highlights and FAQ are not from the API:** `ProductHighlightsTabs` builds its nutrition, negative / positive rows and FAQ from mock-style defaults even for API products, including **made-up ingredients and allergens** ("Ingredient name here", "Wheat", "Milk") on real products; `highlights` and `faq` from the product detail API are mostly unused. **Fix:** render the API sections; never show invented nutrition or allergen claims for real products. Then remove the `noindex` below.
- **API product pages are `noindex, follow`:** `/store/[id]` is now rendered on the server with real metadata and JSON-LD, but because of the invented highlights above, `generateMetadata` keeps API products out of search results. **Fix:** delete the `isApiProduct` rule once the highlights are real.
- **Brand pages are not in the sitemap:** `/brand/[slug]` pages are found only through links on product pages, because no API lists the brands. The sitemap also has only mock products. **Fix:** add brands (and API products, split into files of at most 50,000 URLs) once the backend has list endpoints.
- **Brand filter counts other than categories cover the whole store:** the brand API limits categories to the brand, but grade, nutrition, score and diet counts do not. We do not show those. **Fix:** have the backend limit them before they are shown.
- **Brand logo is an initial:** the brand API sends no logo. **Fix:** show it in `BrandHeader` once the backend sends one.
- **Unknown brands answer 200 on the API:** `getCachedBrandPage` treats a brand with 0 products as not found. **Fix:** have the backend return 404. Some products also have the wrong brand (e.g. Dr. Oetker under PEPPY), and list items have `brand_id: null`.
- **Store list has no first-load state:** until the first product filter response arrives, the list shows "No products match". **Fix:** show a skeleton in `ProductCatalogSection`.
- **ngrok images go through the proxy:** `toProxiedImageUrl` (store images and the profile photo) sends ngrok image URLs through `/api/proxy` to skip the ngrok warning page. **Fix:** remove it once the backend has a real domain.
- **Banner links are translated in the frontend:** `resolveBannerLink` turns the API's banner `cta_url` values (API filter URLs, `/pro`) into something this site can open. **Fix:** have the backend send website URLs.
- **App download links are placeholders:** on the home page `StoreBadges` links to `/get-app`, which does not exist (404) and is also used by the header and My List; on the store and product pages it links to the App Store / Google Play home pages. **Fix:** add the real app links in one place, and create or replace `/get-app`.
