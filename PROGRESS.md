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
- **Edit personalisation: done, not tested on the real backend.**
  `/profile/personalisation`, opened from the account menu; each detail is
  saved on its own with `action: "update"`. Loads with skeletons. New design
  with its own edit screens (`Edit…Step`); onboarding keeps the app's look.
- **Header name after onboarding: done.** The name step saves through
  `/api/auth/profile`, which also rewrites the customer cookie.
- **Customer profile API: done, not tested on the real backend.**
  `useCustomerProfile` (GET customer/profile) gives the account menu its name
  and the header its photo, or the backend's `no_profile.png`; the initial is
  shown only when there is no image or it fails to load.
- **Explore Store API: partly done.** Store page, product filter and product
  detail use the API; some sections still use mock data (see `AGENTS.md`).
- **Brand page: done.** `/brand/[slug]` (e.g. `/brand/peppy-5`), opened from the
  brand name on a product page. Waiting on the backend for a brand list, logo
  and per-brand grade / nutrition counts (see `AGENTS.md`).
- **Login page: done, redesigned.** Full-page `/login` in the same layout as onboarding,
  one "Let's get started" form for login and signup;
  the login modal is gone. An interrupted checkout resumes afterwards.
- **Onboarding layout like the mobile app: done.** Mascot artwork with the scale
  and podium is still missing (see `AGENTS.md`).
- **My subscription: done, not tested on the real backend.**
  `/profile/subscription`, opened from the account menu: current plan, payment
  history by year and "Cancel subscription" (moved from the plans page).
- **Current plan on the Pro page: done, not tested on the real backend.**
  Pro members see their plan instead of the plans and "Why upgrade to Pro?".
- **Pro page banner and member card: new design done.** Dark green banner with
  the mascot, the logo and PRO+ badge, and "Choose your plan" for non-members. The benefits table's Pro column has the same artwork.
- **PRO+ badge in the site header: done, not tested on the real backend.** Next to
  the logo, for premium customers only.
- **Staging indexing switch: done, not deployed yet.** Build staging with
  `DISABLE_INDEXING=true`.
- **App Store / Google Play badges: done.** Shared `StoreBadges` component; the
  real store links are still missing (see `AGENTS.md`).
- **Next phase:** "Resend code", referral API.
- **Razorpay Pro subscription:** built (see `Pro_Subscription_Payment_flow.md`);
  now uses the real login instead of the dev token.

---

## 2027-01-01

### Changed: age, height and weight clearly slide (onboarding and editing)

- New `NumberWheel`: digits to slide through, for age, height and weight. It
  replaces the age digits, the height / weight readouts in onboarding and the
  − / + buttons in editing. In ft it steps by whole inches (`HeightWheel`).
- New `SlideRuler` replaces the three separate height / weight rulers
  (`EditRuler.tsx` deleted). Onboarding rulers now show numbers too.
- Both share `src/hooks/useSlideValue.ts`: the digits and ticks follow the
  finger, glide on after a quick slide and settle on a whole number. Tap,
  scroll and arrow keys work too. The final value is set when the finger lifts.
- So users see it can slide: pulsing arrows, and one small move when the step
  opens (off with "reduce motion"; not repeated when switching cm / ft).
- Later the same day, on request: removed the "Slide to change" text
  (`SlideHint.tsx` deleted) and the opening move plays once instead of twice.
- Verified: types, ESLint, and headless Chrome with mocked APIs for all three
  steps, onboarding at 320, 390 and 1440 px, editing at 390 and 1440 px: drag,
  flick, touch, tap, keys, ruler and digits in sync, ft, and the value sent on
  Save / Next. Not tested on a real phone; no production build was run.

### Changed: one "go back" button for the whole site

- New `src/components/common/BackButton.tsx`: green text with a left arrow, or
  the arrow in a box (`variant="icon"`) where a label does not fit. It is a link
  with `href`, otherwise a button. Use it for every new "go back" control.
- Replaces the five different ones: login ("Back", "Change number"), edit
  personalisation ("All details"), the onboarding steps, My List on phones and
  the checkout result ("Back to plans"). Where they go back to is unchanged.
- Not changed: carousel and paging arrows, and the main "Back to Explore Store"
  button on the two not-found pages.
- Verified: types, no new ESLint problems, and headless Chrome with mocked API
  answers: look and click of all five on phones; login, personalisation and
  onboarding on desktop too. No production build was run.

### Changed: new login / signup design, centered on every screen size

- Fixed: the mobile number, consent and OTP steps were only centered from
  640px up and sat at the top of the screen on phones. `AuthSplitLayout` has a
  new `isCentered` option (used by `/login`), with a spacer that gives way when
  the step needs the room; onboarding keeps its own alignment.
- Left panel: dark green card with the title at the top and the mascot standing
  on the A–E food grades (new `GradeStrip`). It is shared, so onboarding has it
  too. The mascot is sized by the free space, so it also fits low screens.
- Mobile number and OTP steps: larger headings, fields and buttons, a separate
  +91 part, filled OTP boxes in green. Phones and tablets get a small version of
  the panel on the mobile number step; it is hidden on very low screens.
- UI only: `useOtpLogin`, the consent step and the API calls were not changed.
- `public/images/login/lemon-mascot.png` is no longer used.
- Verified: types, ESLint, and headless Chrome with every API call mocked at nine
  sizes (320x568 to 1440x900, and 844x390 sideways): OTP centered, no sideways
  scrolling; no OTP is requested before both consents are ticked; typing, a
  wrong code and "Change number" work as before. First onboarding step checked at
  three sizes. Not tested: a real login, a real phone with its keyboard open,
  the later onboarding steps, a production build.

### Changed: official App Store and Google Play badges

- Moved the new badge files from the project root to
  `public/images/store-badges/` as `app-store-badge.svg` and
  `google-play-badge.svg`.
- Added `src/components/common/StoreBadges.tsx` (both badges with their links).
  It replaces the hand-drawn buttons in the product page's "Get the full
  report" bar (`ProductWarningOctagons`), the store and category app banner
  (`StoreAppBanner`), the home page hero (`FactScanStoreExperience`) and the
  home page "Your Health Matters" section (`HealthMattersSection`).
- The links are unchanged and still placeholders (see `AGENTS.md`).
- Verified: types pass; ESLint reports the same problems as before in these
  files and none in the new one; headless Chrome at 320, 360, 768 and 1440 px on
  the home, store and one mock product page: no overflow. The category page
  uses the same banner but was not opened; no production build was run.

## 2026-12-31

### Changed: new design of the Pro page banner, member card and personalisation

- `ProHero`: dark green banner with the mascot, a checklist and a "Choose your
  plan" link to the plans (not for Pro members). The crowns are gone, so
  `public/images/subscription/pro-crown.png` is no longer used.
- `ProMemberCard`: yellow plan card, large "days left", thicker progress bar.
- "Edit Personalisation Details" is 1248px wide with 1 / 2 / 4 columns.
- The 8 edit screens have a new layout (`EditorLayout`): "All details" link
  instead of the boxed back button, a menu of all details from `lg`
  (`DetailsNav`), and a "Save" button that stays at the bottom of the screen.
- New `EditOptionSteps`, `EditMeasurementStep`, `EditRuler`, `EditStage`. The
  age step is still `SignupAgeStep`, styled by `StepEditContext`.
  Onboarding looks the same as before.
- Activity, health, diet and allergen icons still come from the backend. The
  backend's activity `bg_color` / `border_color` are used in onboarding only.
- Skeletons follow the new layouts.
- Verified: lint, types, and headless Chrome at 360, 390, 768, 1024 and 1440 px
  with mocked logged-in API answers (plans and Pro content were real): no
  overflow or covered buttons; saving, ruler, units, Back and the menu work.
  Not tested with a real account or the backend's real icons; no production
  build was run.
- Known: on a very fast current-plan answer, the Pro page's loading skeleton logs a
  hydration warning for members (its member / guest variants differ). The
  code that chooses the variant was not changed here.

### Removed: direct API mode and the unused BackendPanel

- Removed `NEXT_PUBLIC_USE_DIRECT_API` and its code (`getPublicApiBaseUrl`,
  `shouldUseSameOriginProxy`). Browser requests now always use `/api/proxy`,
  which was already the default; direct mode broke every logged-in call.
- Deleted `src/components/common/BackendPanel.tsx`, which nothing imported.
- Removed the flag from `.env`, `.env.example` and the list in `AGENTS.md`.
- Kept `NEXT_PUBLIC_API_BASE_URL` as the server-side fallback for
  `API_BASE_URL`, until every deployment is known to set `API_BASE_URL`.
- Verified: type-check and ESLint (`src/lib/api`) pass. Not tested in the browser
  and no production build was run.

### Added: staging switch that blocks search engines and AI crawlers

- `DISABLE_INDEXING=true` (read at build time, `src/lib/indexing.ts`) sends
  `X-Robots-Tag: noindex, nofollow...` on every response, sets the robots meta
  tag to noindex, empties the sitemap, and makes `robots.txt` block everyone
  except Googlebot and Bingbot, which must open pages to see the noindex.
- Off by default, so production is unchanged. Never set it on production.
- Verified: lint, types, and a production build of a copy with the switch on and
  off, checking pages, an image, an API route, `robots.txt` and the sitemap.
  Not tested on the staging server.

### Added: crowns in the Pro page banner background

- `ProHero` has small, semi-transparent crowns scattered behind the text: 4 on
  phones and tablets, 10 from `lg`. Fixed positions, decorative only.
  Later made about 25-30% larger, and checked again at the same widths.
- `crown_pro.png` moved to `public/images/subscription/pro-crown.png`. It is only
  54×35 px and the crown's top points are cut off; a better file can replace it.
- Verified: lint, and headless Chrome on `/plans` at 320, 390, 768, 1024 and
  1280 px.

### Changed: logo and PRO+ badge in the Pro benefits table

- The last column's header in `BenefitsTable` shows the FactsScan logo and PRO+
  badge instead of text, for everyone; the API's `pro` header label is no longer
  used. Sizes follow the screen width.
- Verified: lint, and headless Chrome on `/plans` at 320, 390, 768 and 1280 px.

### Changed: Pro page banner shows the PRO+ badge to everyone

- Removed the premium-only rule from `ProHero` and the skeleton, and reduced the
  gap between the logo and the badge. The header badge is still premium only.
- Verified: lint, and headless Chrome on `/plans` at 390 and 1280 px as guest,
  free and premium, with mocked session and current-plan answers.

### Added: PRO+ badge next to the header logo

- `FactsScanLogo` has an `isPremium` prop; `Header` sets it from
  `useCurrentPlan` (`is_premium`). The badge is part of the link to the home page.
- `GET subscription/current-plan` is therefore now called on every page with the
  header for logged-in customers, once per full page load; the Pro page shares
  the cached answer. Guests skip it. No badge while it loads or if it fails.
- Verified: lint, and headless Chrome on the home page at 320, 390, 768, 1024
  and 1280 px as guest, free and premium, with mocked session and current-plan
  answers. Not tested with a real premium account.

### Changed: PRO+ badge only for premium customers

- The Pro page banner shows the PRO+ badge only when the current plan has
  `is_premium`. Guests, free customers, and anyone whose plan could not be
  loaded see just the logo. The skeleton matches.
- The API's `hero.badge` is no longer used in the banner.
- Verified: lint, and headless Chrome at 390 and 1280 px as guest, free and
  premium, with mocked session and current-plan answers. Not tested with a real
  premium account.

### Changed: logo and PRO+ badge in the Pro page banner

- `ProHero` shows the FactsScan logo with the PRO+ badge image below it, instead
  of the yellow text chip. Both scale with the screen; the skeleton matches.
- The API's `hero.badge` text is now only the badge's alt text; without it the
  badge is hidden, as before.
- Images moved from the project root to `public/images/subscription/`
  (`factsscan-logo-outlined.png`, `pro-plus-badge.png`).
- Verified: lint, and headless Chrome on `/plans` at 320, 390, 768 and 1280 px.
  The type check still fails only on the missing `FavoriteListPopover`.

### Changed: "days left" uses the ISO expiry date

- The backend confirmed that all plan dates are Indian time and is adding
  `*_iso` fields. "Days left" uses `expiry_date_iso`, or the text date until
  that is deployed (see `AGENTS.md`).
- Verified with example values in Node, in three time zones. Not tested against
  the real backend; the ISO fields are not deployed yet.

### Added: current plan on the Pro page

- `/plans` and `/subscription` call `GET /api/web/subscription/current-plan`
  (see `website-current-plan-api.md`) before plans and pro-content. With
  `is_premium` a `ProMemberCard` replaces "Choose Your Plan" and "Why upgrade to
  Pro?"; the banner and benefits table stay. Guests skip the call.
- Campaign customers (`show_buy_button`) can open the plans from the card. The
  plans are requested only when shown.
- If the call fails, the plans are shown (the backend refuses a second purchase).
- After a payment, or a 409 "already Pro", the page reloads the current plan and
  switches to the card.
- `other_active_platforms` is now shown as a note on the card and on "My
  subscription", which also shows admin accounts and the real state
  (e.g. "Cancelled").
- A restricted account (`SpamUserDetected`) sees the backend's message when it
  is logged out.
- Verified in Chrome with mocked API answers: every sample in the API doc,
  cancelled, on hold, 401, 500, guest, buying, resuming a checkout after login,
  phone and tablet width. Not tested against the real backend.

### Added: "My subscription" page with payment history

- `/profile/subscription` (`GET /api/web/subscription/history`): current plan and
  payments by year, collapsible, first 10 then "Show all"; a table on desktop,
  a list on phones. Linked in the account menu; guests go to `/login` first.
- Moved "Cancel subscription" here from the plans page and removed
  `CancelSubscriptionPanel`. It shows only when the API sends
  `show_cancel_button` for a website plan; auto-renewing app plans point to
  Google Play / App Store. The page reloads its data after cancelling.
- An expired login while cancelling now logs the user out, like other calls.
- Verified in Chrome with mocked API answers: expired, active, cancelling, app
  plan, no plan, error, phone width, guest redirect. Not tested against the
  real backend.
- Found, not changed: `ProductCard` and `ProductDetailStage` import
  `./FavoriteListPopover`, which is not in the repo, so the type check fails.

### Changed: all listing filters come from the API

- Store and brand page: grades, score presets, slider limits, sorting and the
  search placeholder now come from the API's `filters`, passed as one
  `apiFilters` prop. `sortBy` and `grades` hold the API's own values.
- "Below 40" now sends `max_score=39` (was 40), as the API defines it.
- `score_range.min` / `max` follow the other filters (e.g. 81–100 for grade A),
  so the slider (`ScoreFilter`) does too; it is hidden when there is one score
  or none. `scoreMin` / `scoreMax` are `null` for no limit.
- Grades without matches are hidden, unless selected.
- The store keeps its filter choices when a request fails.
- Still ours: grade colors, which allergens show first, and the mock
  `CategoryExploreView` with its own sort list.
- Verified: type check, lint, production build, and headless Chrome against the
  real backend (store and brand at 1280px, store at 320px).

### Changed: brand category counts, level 4 categories, unused components

- The brand API now returns only the brand's categories, so their counts are
  shown and `showCategoryCounts` is gone.
- Level 4 is the last category level: selecting one sends `category_level_4[]`
  once to filter the products and no longer shows loading rows for children.
- Deleted 8 components / hooks nothing imported (`CollectionsSection`,
  `ExploreStoreHero`, `HealthScoreBreakdown`, `ProductDetailModal`,
  `StoreInsightsSection`, `StoreSubNav`, `TrendingInCitySection`,
  `useSavedProducts`) and the mock data, types and functions only they used.
- Verified: type check, lint, production build, and the filters on both pages in
  headless Chrome.

### Removed: unused static category and filter code

- Deleted `ShopByCategorySection.tsx`, `useCategoryOverviewQuery`,
  `useFilteredProductsQuery` and the unused `selectedCategoryId` in
  `useExploreStore`; nothing imported them.
- The sidebar no longer shows a mock product count next to "Score" while the
  first store response loads.
- Kept: `CategoryExploreView`, `getCategoryCounts` and the mock nutrition match.
  They still run when the API sends no top categories.
- Verified: type check, lint, production build, and the store and brand filters
  in headless Chrome.

### Changed: categories load level by level, nutrition comes from the API

- Store and brand page: `CategoryFilter` replaces the flat category list. The
  API sends level 1; selecting a category sends its id
  (`category_level_1[]`…`category_level_4[]`) and the same response brings the
  products and the next level. One path is open at a time.
- Only the deepest selected id is sent; the API returns the same result with or
  without its parents. Clicking the selected category goes one level up; the
  arrow closes or opens a branch without changing the filter.
- The API drops categories with no matches, even the selected one.
  `categoryTree.ts` keeps the selected path visible with 0 products.
- Nutrition options come from `filters.nutrition`; `ProductFilterState.nutrition`
  holds the API's own values. Options without matches are hidden, unless selected.
- The mock category list in the sidebar is gone. The store list now dims while
  updating and shows an error with "Try again".
- Verified: type check, lint, production build, and headless Chrome against the
  real backend: store at 1280 and 320px, brand page at 1280px.
- Not tested: a real phone, a screen reader, or the brand page on mobile.

### Changed: allergen and diet filters come from the API

- The shared filter sidebar (Explore Store and brand page) now lists
  `filters.allergies` (31) and `filters.diets` (adds Vegan) from the API. The
  hardcoded lists and the name mapping are gone: `ProductFilterState.diet` and
  `.allergens` hold the API's own values.
- 10 common allergens show first (`COMMON_ALLERGENS`, order only), the rest
  behind "Show all"; selected ones stay visible. Both sections are hidden when
  the API sends no options.
- Verified: type check, lint, production build, and Chrome at 1280 and 320px on
  both pages against the real backend (params sent, counts, chips, clear all).
- Not tested: a real phone, or a logged-in / Pro customer.

### Checked: brand API parameters (no code change)

- The query parameters match the backend's API docs: same names, arrays as
  `grade[]=D&grade[]=E`, and valid values. Checked against the real backend,
  including a combined filter request through `/api/proxy`.
- `allergies[]` hides products containing the allergen, as our label says. The
  API also ignores unknown names and keeps products with no allergen data.
- Not offered in our filters at that point: vegan (`vgn`) and 23 of the API's 31
  allergies (both added above), and category levels 2-4. `per_page` is not sent
  (API default: 16).
- Not checked: clicking each filter in a browser, and `min_score` /
  `max_score` / `sort_by` results beyond the PEPPY brand.

## 2026-12-30

### Added: brand page
- `/brand/[slug]` and `/brand/[slug]/page/[page]` with a breadcrumb, brand
  header and the store's catalog (`ProductCatalogSection`). The brand name on
  the product page links to it; it is not in the navbar.
- API: `GET explore-store/brands/{id}` with types, service, query key and hook.
- SEO: products are in the server's HTML, with own title, description,
  canonical, social tags and JSON-LD. Pages are cached for an hour. Unknown
  brands and pages are a real 404; old or wrong slugs redirect (308). This
  needs `ensureStatic = "navigation"`; do not remove it.
- Filters are local to the page and do not carry over to the store. Search
  waits for a pause in typing. Loading and error states included.

### Changed: product page rendered on the server
- `/store/[id]` loads API products on the server (as a guest) with real
  metadata, JSON-LD and 404s; the customer's own version loads afterwards.
  Logged-in customers see a placeholder for the highlights until then.
- API products stay `noindex` (now with `follow`): their highlights show
  made-up ingredients and allergens (see `AGENTS.md`).
- Do not use `useQuery` with `initialData` on these pages: it reads the clock,
  which drops the page from the prerendered HTML.

### Fixed: category filter in Explore Store
- The API now sends categories as `id` / `name`; the filter still read `value`
  / `label`, so names were blank and clicking did nothing.

### Changed: shared store components
- Product cards are real links; `onSelect` is gone. New
  `catalogFilterHandlers.ts` and `filterDefaults.ts` are shared by the store and
  brand pages.
- The default site address is now `https://factsscan.com` (was `factscan.in`).
- Verified: `tsc`, eslint (no new problems), production build and, against the
  configured backend, status codes, HTML and headless Chrome at 320, 375, 768,
  1024 and 1440px: navigation, search, category, grade, sort, pages, error and
  retry. Not tested: a logged-in or premium customer, a real phone, or
  Google's Rich Results Test.

### Changed: product detail types match the updated API
- `ExploreStoreProductDetailResponse` gained `product.brand_id`, `info_links`,
  `daily_intake_text` / `daily_intake_percentage` on nutrient rows, and
  `total_count` / `remaining_count` on allergens. None of them are shown yet.
- `weightage` is now `number | string`: without premium, the API sends
  scrambled text in some nutrient rows. The product mapper skips those.
- Verified: `tsc`, eslint, and a guest response for product 137525 from the
  configured backend. Not checked: a premium response, or the page in a
  browser. `daily_intake_*` and `info_links.fopl_warning` were always `null`,
  so their non-null types are assumed.

## 2026-12-29

### Changed: header shows the backend's `no_profile.png`
- Customers without a photo now see that image instead of their initial. The
  initial stays as the fallback when there is no image or it fails to load.
- Verified: `tsc`, eslint, and the header in headless Chrome with a mocked
  profile and the real image file.

### Changed: skeletons on "Edit Personalisation Details"
- The spinner is replaced by placeholders shaped like the real content: the
  list keeps its real labels, and each edit screen has its own skeleton
  (`EditorSkeleton`) with a working title and back button. Update it when the
  layout of a `Signup…Step` changes.
- The allergens value and screen also show a skeleton while the allergy list
  loads (before: "…" and a spinner). Onboarding itself is unchanged.
- The back button and title moved to `EditorLayout`, shared by the editor and
  its skeleton.
- Limit: opening an edit link directly (`?edit=…`) can briefly show the list
  skeleton first, because the page is prerendered without the URL parameter.
- Verified: `tsc`, eslint, and all 9 screens in headless Chrome at 1280 and
  390px with mocked API answers. Not tested against the real backend.

### Fixed: pages no longer crash without WebGL
- Before, a browser without WebGL got a blank home page and "Something went
  wrong" on `/store`. New `SafeCanvas` (`src/components/common`) wraps the home
  story, the features phone and the store's phone scanner: if the 3D scene
  fails, only that spot shows a still. Use it instead of `<Canvas>`.
- Stills in `public/images/3d-fallback/`, captured from the real scenes: the
  store aisle and one phone per feature step. The scanner shows a still laser
  line. **Capture them again if the 3D scenes change.**
- Limit: without WebGL the home story keeps the same aisle picture while its
  text cards change.
- Verified: `tsc`, production build and, in headless Chrome on the dev server
  and the production build, `/` and `/store` with and without WebGL. eslint
  still reports 7 errors in the edited files, the same as before. Not tested on
  a real device without WebGL.

### Changed: larger initial in the header avatar
- 15 → 17px in the button, 18 → 20px in the menu. Not checked in a browser.

### Changed: header avatar and account menu design
- Account button: a 36px round avatar without the pill or arrow; a green ring
  on hover and while the menu is open.
- Menu: avatar, name and mobile number on top ("Signed in" removed), "Edit
  personalisation" with an icon and a short description, and a quieter "Log
  out" that turns red on hover. Below `sm` it spans the screen width.
- Verified: `tsc`, eslint and, in headless Chrome on the dev server with faked
  login and profile responses: 1280, 768, 390 and 320px, photo, long name, no
  name, "Logging out…" and closing on an outside click. Not tested with a real
  login or on a real phone.

### Changed: no name beside the header avatar
- The account button shows only the photo or initial and the arrow; the name
  and mobile number are still in the menu it opens.
- Verified: `tsc` and eslint. Not checked in a browser.

### Added: customer profile from the API, photo in the header
- New `useCustomerProfile` hook (TanStack Query), `customer.service.ts` and
  `types/customer.ts` for `GET customer/profile`. Called only when logged in
  and onboarded; one shared request, cached per customer, stale after 5
  minutes, refetched on returning to the tab and after a personalisation edit,
  cleared on logout. A 401 logs the user out.
- Header: photo in the account button; the initial when there is no photo, the
  backend sends `no_profile.png`, or the photo fails to load. The customer
  cookie is shown until the profile loads or if it fails (see `AGENTS.md`).
- Changed: the ngrok image workaround moved to `toProxiedImageUrl` in
  `src/lib/api`, shared by the store images and the profile photo.
- Removed: the sample response `customer_get_profile.json`.
- Verified: `tsc`, eslint on the changed folders, production build and, in
  headless Chrome with a mock backend: guest, pending onboarding, photo,
  `no_profile.png`, no name, broken photo, 500, 401, logout, and page
  navigation without a second request. Not tested: the real backend, the
  refetch on tab focus and after a personalisation edit.

### Added: typed-in allergies on "Update Allergens"
- The onboarding "Other" card and popup are reused. Saved typed-in names (in the
  summary, but not a selected allergy of the list) are shown as removable cards
  and in the list row. Replaces the earlier empty `NewAllergyNames`.
- Saving sends all typed-in names, old and new, so none are lost if the backend
  replaces the list. **To be confirmed: sending a saved name again must not
  create a duplicate.**
- Verified: `tsc`, eslint and, in headless Chrome at 390x844 with a mock
  backend: saving unchanged, adding, removing, listed and duplicate names,
  reload. Not tested against the real backend or on a real phone.
### Open: health priority keeps the old option after an edit
- Reported: Hypertension saved, only Muscle Gain selected and saved, and both
  come back (same with Muscle Gain → Obesity).
- Checked in headless Chrome with a mock backend: the page sends the cleared
  field as `""`, the same format as onboarding. The reported result appears
  only when the mock ignores `""`. Likely a backend problem; not confirmed on
  the real backend. No code changed.

### Added: "Edit Personalisation Details" page
- `/profile/personalisation` (link in the account menu): the disclaimer and 8
  details with their saved values from `customer/personalisation/summary`. Guests
  are sent to login first. Name and location are left out.
- Each detail opens its onboarding step with the saved value and a "Save"
  button (`StepEditContext` hides the step's heading, progress and Back).
  After saving, the list opens again with a success message.
- `/api/onboarding/save` also accepts `action: "update"` with only the changed
  fields. Health priority always sends both id fields, so switching from a
  condition to a goal clears the first.
- Allergens use `customer/allergies` with the full id list and an empty
  `NewAllergyNames`. **The backend must keep typed-in allergies then (to be
  confirmed).**
- Changed: the expired-login handling of `useOnboarding` moved to
  `useSessionErrors`, shared with the new `usePersonalisation`.
- Verified: `tsc`, eslint on the changed folders, production build, and all 8
  edits, a failed save, browser Back and the redirects in headless Chrome
  (1280x800; screens also at 390x844) with a mock backend using the sample JSON.
  Not tested against the real backend, on a real phone, or the full onboarding
  flow again (only its name step and the save route).

### Changed: onboarding name step starts empty
- The input is no longer pre-filled with the account name, because the backend
  gives new users a generated "guest_..." name. A name the user typed is still
  kept when the page is refreshed.
- Verified with `tsc` and eslint; not checked in a browser or against the real
  backend.

### Changed: health profile (complete) screen and referral popup UI
- Complete screen: uses `OnboardingStepShell` like the other steps; Energy is
  highlighted, then Protein / Carbs / Fat, then the other values. Everything
  shown still comes from the save response.
- Built-in icons are shown when an API icon is missing or does not load
  (`RemoteIcon` has a new `fallback`); before, the space stayed empty.
- Removed: the close button on the complete screen. It skipped the referral
  popup; now "Start Smarter Choices with FactsScan" is the only way on.
- Referral popup: white card with the mascot, a visible label and "Skip for now"
  instead of the X. Texts and behaviour are the same; the code is still not sent
  anywhere (see `AGENTS.md`).
- Verified: `tsc`, eslint, and both components in headless Chrome at 1440x900,
  1366x768, 390x844, 320x568 and 740x360, with API icons loading and failing.
  Not tested in the full flow, with the real backend or on a real phone.

### Added: "Add" button and unique names in "Write Other Allergies"
- "Add" next to the input does the same as Enter; the popup stays open.
- A typed name must be new: names already in the API list or already added are
  refused with a message. Case, spaces, punctuation and simple plurals are
  ignored ("tree-nut" = "Tree Nuts"); see `src/lib/onboarding/allergyName.ts`.
- Removed: a typed name that matches a listed allergy no longer selects it
  automatically; the message asks the user to select it in the list.
- Verified with `tsc`, eslint and the popup alone in headless Chrome, using the
  API's sample names; not tested against the real backend or on a real phone.

### Fixed: Enter closed the "Write Other Allergies" popup
- Phone keyboards often do not report Enter as "Enter", so the form was
  submitted and the popup closed after one allergy. Enter now only adds the
  name; Submit adds what is still typed and closes.
- Verified with `tsc`, eslint and headless Chrome (normal and phone-style Enter,
  Enter on an empty input, Submit); not tested on a real phone.

### Changed: login page wording
- Visible heading is now "Let's get started" (was "Log in or sign up"), and the
  desktop left panel text is "Know what's really in your food and make choices
  that fit your health.", which suits both new and returning users. The text below the heading, the tab title and
  the screen reader page title are unchanged.
- Verified with `tsc` and eslint; not checked in a browser.

### Changed: new mascot in the left panel
- `AuthSplitLayout` shows `mascot-panel.png` (from
  `onboarding_left_panel_mascot.png`), a little larger because the artwork has
  wider margins. The panel is shared, so `/login` shows it too. The steps keep
  their own mascots.
- Verified with `tsc`, eslint and headless Chrome at 1024x768, 1366x768 and
  1440x900 (faked API answers).

### Changed: onboarding screens fill the screen like the mobile app
- New `OnboardingStepShell`, used by the name, 8 question and state steps:
  progress and heading on top, content filling the space between, Back / Next
  pinned to the bottom. The complete screen has the same structure.
- Content sizes itself to the free height (mascots, height ruler, activity
  cards); longer lists scroll above the buttons. Male / Female cards are
  stacked on phones and side by side from 640px.
- App look: brighter green (`--fs-app-green` tokens in `globals.css`), boxed
  age, app-style rulers, 3-column health and allergy cards. The location,
  custom allergy and referral popups use the same green. Login keeps its green.
- Removed: "Scroll the ruler" hints and the numbers on the height ruler (the
  app has neither).
- Fixed: "Red Hat Display" was named but never loaded, so login and onboarding
  showed a fallback font. Now loaded with `next/font`.
- Verified: `tsc`, eslint, and the whole flow (name to complete, location
  denied) in headless Chrome on the dev server with faked API answers, at
  320x568, 360x640, 390x844, 768x1024, 1366x768, 1440x900 and 844x390.
- Not verified: the real backend, a real phone, Safari / Firefox, a production
  build, and the location-allowed, custom allergy and referral popups.

### Checked: sharing the site with QA through ngrok (no code changed)
- Cause of the broken tunnel: ngrok pointed at `next dev`, whose live-reload
  WebSocket (`/_next/hmr`) is refused for the ngrok host, so React never
  starts and no button works. Fix: tunnel a production build
  (`npm run build`, `npx next start -p 3001`, `ngrok http 3001`).
- Verified: build passes; `/store` and `/login` are interactive and the store
  and plans API calls return 200 on the local production server.
- Verified through the ngrok link too: `/store` and `/login` are interactive;
  store, product filter and plans API calls return 200 in about 2-3 s.
- Not tested: OTP login, payment.
- Found: `/terms`, `/privacy` and `/get-app` are linked but return 404.

### Added: design for app-like onboarding screens (no code changed)
- Design canvas: https://claude.ai/artifact/Sd2tGfk7uGQMvE3pNGvEYZ (private to
  its owner until shared). All 8 steps for phone and desktop, plus samples for
  small phone, tablet and laptop.
- Each step fills the screen: progress and heading on top, content in the space
  between, Back / Next at the bottom. Colours and proportions follow the app.
- Checked as static pages in headless Chrome at 360x640, 390x844, 768x1024,
  1366x768 and 1440x900. Not checked: the published canvas itself.
- Not designed: name, state and complete steps (no app screenshots).

### Added: "Get the app" box on the login page
- The old modal's app box is back on the mobile number step, reworded ("Scan
  products on the go"), because new users can now sign up on the website.
- Verified with `tsc`, eslint and headless Chrome on the dev server (desktop,
  360px, link to the download section).

### Changed: login is a full page, not a modal
- New `/login` (`LoginPageClient`, `LoginPhoneStep`, `LoginOtpStep`): number →
  consents if needed → OTP. Log in and Sign up open the same page, because the
  API decides which one it is.
- `/login` and `/onboarding` share `AuthSplitLayout`; going from one to the
  other no longer reloads the page. Onboarding is still mandatory.
- `src/proxy.ts`: logged-in users are sent away from `/login`; pending users go
  from `/login` to `/onboarding` and keep their return page.
- After login the user returns to the page they came from, filters included.
- The name step says how many questions follow.
- The session is checked again whenever the tab gets focus, so a login or
  logout in another tab is noticed.
- Moved: `lib/onboarding/returnPath.ts` → `lib/auth/returnPath.ts`,
  `HideOnOnboarding` → `HideOnAuthPages`, side panel texts → `stepMessages.ts`.

### Added: checkout resumes after login and onboarding
- The chosen plan travels in the return URL (`/plans?checkout=<planId>`,
  `CheckoutResume`) and the payment opens once. A guest who goes back only gets
  the plan selected again. Item removed from `AGENTS.md`.

### Removed
- `LoginModal`, `useAuthModalStore`, `OnboardingSidePanel`, `shield-check.jpg`
  (only the modal used it), and the "OTP sent" toast (it covered "Change
  number" on phones; the page already says so).

### Verified (login page)
- `tsc`, eslint (no errors in the changed files), `next build`, and headless
  Chrome against a production build with a mocked backend and Razorpay:
  returning and new users, consents, wrong OTP, changing the number, Back,
  return page, checkout with and without onboarding, logout, two tabs, unsafe
  `next` values, desktop / 360px / short screens.
- Not tested: the real OTP API, a real Razorpay payment, SMS autofill.

### Design only: login to onboarding options (no code changed)
- Mocked up four ways to fix the jump from the login modal to the full-screen
  onboarding: https://claude.ai/artifact/DLedU8TtrEErGJ7PJZSwz5 (private).
- Option 1 (one full page throughout) was chosen, see above. The mockups were checked by
  reading their source, not in a browser.

### Changed: OTP button
- Removed the tick mark from "Verify and Log in" / "Verify and Create account".

### Fixed: OTP digits lost when entered very quickly
- `LoginModal`: the OTP step moved the cursor to the first box 120 ms after it
  opened, even when the user was already typing in another box. It no longer
  does.
- A full code autofilled into the first box now fills all four boxes; only its
  last digit used to be kept.
- Verified in headless Chrome (mocked backend): both problems were reproduced
  before the fix; fast entry, autofill, typing, Backspace, paste and login pass. Not
  tested with real SMS autofill on a phone.

### Added: lemon mascots on the onboarding page
- Artwork in `public/images/onboarding/` (`mascot-default`, `-female`,
  `-height`, `-weight`), moved from `temp_mascot/`, which is removed.
- New `OnboardingMascot` (`next/image`, so small optimised files are served).
- Default: left panel, age step, "Male" card. Female: "Female" card. Height and
  weight steps have their own mascot, which still scales with the ruler.
- Height step: the mascot and ruler are sized from the free screen height
  (`--stage`), because the first version looked too small.
- Height step: FT / CM tabs next to the value (the active one is highlighted)
  replace the button that showed the unit you would switch to.
- Weight step: removed the balance scale icon; larger mascot with a shadow.
- The gender emoji are gone (item removed from `AGENTS.md`).
- Verified with `tsc`, eslint, `next build` and headless Chrome (mocked
  backend): images load, desktop and 360px, lowest / highest height and
  highest weight; the earlier onboarding checks still pass.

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
