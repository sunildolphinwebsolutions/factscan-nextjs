# FactsScan Website: Pro Subscription Payment Flow (Razorpay)

Implementation guide for the Next.js frontend. It covers the `/plans` page, the
checkout, payment verification and cancellation.

---

## 1. Overview

- Website users buy **FactsScan Pro** as a **Razorpay Subscription** (auto-renewing).
- The mobile apps keep Apple / Google billing. This flow is for the **website only**.
- The frontend never handles prices, Razorpay plan IDs or secrets. It only:
  1. shows the plans,
  2. asks the backend for a checkout session,
  3. opens Razorpay Checkout with the options the backend returns,
  4. sends Razorpay's payment result back to the backend to verify.

```
/plans page
   │
   ├─ GET  /subscription/plans          → plan cards
   ├─ GET  /subscription/pro-content    → page texts + benefits table
   │
   ▼  user picks a plan → clicks Continue
   │
   ├─ not logged in? → open login → then continue
   │
   ├─ POST /subscription/create-checkout-session { plan_id }
   │        → returns `checkout` options (includes subscription_id)
   │
   ├─ Razorpay Checkout popup (Razorpay's own UI)
   │        user pays → Razorpay returns payment_id + subscription_id + signature
   │
   ├─ POST /subscription/verify-payment { those 3 values }
   │        → subscription active → show success
   │
   └─ (later) POST /subscription/cancel
```

---

## 2. Setup

| Item                 | Value                                                                           |
| -------------------- | ------------------------------------------------------------------------------- |
| API base URL         | `{API_BASE_URL}/api/web` (local: `http://127.0.0.1:8010/api/web`)               |
| Razorpay script      | `https://checkout.razorpay.com/v1/checkout.js`. Load it on the plans page only. |
| Razorpay key         | **Not needed in `.env`.** It comes in the API response (`checkout.key`).        |
| Headers (all calls)  | `Accept: application/json`, `Content-Type: application/json`                    |
| Headers (auth calls) | + `Authorization: Bearer <token>`                                               |

**Auth token:** website OTP login is still in progress. Until it's ready, use a
test token from the backend team. Once login is ready, store the token in an
**httpOnly cookie** (not localStorage) and send it as the Bearer header.

---

## 3. APIs

### 3.1 Plans (public)

**API:** `GET /api/web/subscription/plans`
**Auth:** none

**Request:** none

**Response 200:**

```json
{
  "status": true,
  "message": "Plans fetched successfully",
  "data": [
    {
      "planId": 16,
      "planKey": "web_quarterly",
      "title": "3 Months",
      "actualTitle": "3 Months",
      "strikePrice": "₹149",
      "price": "₹90",
      "discountLabel": "Save 40%",
      "badge": "Best value",
      "durationDays": 90,
      "displayOrder": 2,
      "isPopular": true,
      "months": 3,
      "pricePerMonthLabel": "₹30 / mo",
      "savingsAmount": 59
    }
  ]
}
```

**Notes:**

- The list is already sorted. Show it as-is.
- Pre-select the plan with `isPopular: true`.
- `strikePrice`, `discountLabel` and `badge` can be `null`. Hide them when they are.
- Prices are display strings with ₹ already added. Don't do maths on them.
- `planId` is the only value you send back (as `plan_id`).

---

### 3.2 Pro page content (public)

**API:** `GET /api/web/subscription/pro-content`
**Auth:** none

**Request:** none

**Response 200 (shortened):**

```json
{
  "status": true,
  "message": "Pro content fetched successfully",
  "data": {
    "hero": {
      "badge": "PRO",
      "title": "See beyond the label.",
      "subtitle": "...",
      "chips": ["Personalised Scores", "Portion Guidance", "100% Independent"]
    },
    "choose_plan": {
      "title": "Choose Your Plan",
      "subtitle": "Select a billing cycle that fits your routine."
    },
    "summary": {
      "label": "Selected Plan",
      "plan_prefix": "FactsScan Pro",
      "price_label": "Plan price",
      "discount_label": "Pro discount",
      "total_label": "Total",
      "cta": "Continue with {duration} — ₹{price}",
      "trust_text": "Cancel anytime · Instant activation · Ad-free"
    },
    "highlights": {
      "title": "Why upgrade to Pro?",
      "items": [{ "title": "Personalised Scores", "description": "..." }]
    },
    "benefits": {
      "title": "FactsScan Pro Benefits",
      "headers": [
        { "key": "feature", "label": "Features" },
        { "key": "free", "label": "Free" },
        { "key": "pro", "label": "FactsScan Pro" }
      ],
      "rows": [
        {
          "feature": "Product Health Score",
          "free": { "type": "icon", "text": null, "value": "check" },
          "pro": { "type": "icon", "text": null, "value": "check" }
        }
      ]
    }
  }
}
```

**Notes:**

- `summary.cta`: replace `{duration}` with the plan `title` and `{price}` with the plan price.
- `summary` box rows: Plan price = `strikePrice`, Pro discount = `-₹{savingsAmount}`, Total = `price`.
- Benefit cells: `type: "icon"` → `value: "check"` = ✓, `"cross"` = ✗. `type: "text"` → show `text`.
- Both public APIs can be called server-side (good for SEO and first paint).

---

### 3.3 Create checkout session (auth)

Call this when the user clicks **Continue**.

**API:** `POST /api/web/subscription/create-checkout-session`
**Auth:** Bearer token

**Request:**

```json
{ "plan_id": 16 }
```

**Response 200:**

```json
{
  "status": true,
  "message": "Checkout session created",
  "data": {
    "reused": false,
    "expiresAt": "24 Dec 2026 06:29 PM",
    "plan": {
      "planId": 16,
      "title": "3 Months",
      "price": "₹90",
      "...": "same shape as /plans"
    },
    "checkout": {
      "key": "rzp_test_xxxxxxxx",
      "subscription_id": "sub_XXXXXXXXXXXX",
      "name": "FactsScan",
      "description": "3 Months",
      "prefill": {
        "name": "User Name",
        "email": "user@example.com",
        "contact": "+919999999999"
      },
      "notes": { "customer_id": "123", "plan_id": "16" }
    }
  }
}
```

**Notes:**

- Pass `data.checkout` **as-is** into Razorpay Checkout (section 4). Don't edit `key` or `subscription_id`.
- `reused: true` means the user already had an unpaid checkout for the same plan. The same
  `subscription_id` is returned again. This is expected: closing the popup and clicking again is safe.
- `prefill` fields may be missing (no email, etc.). That's fine.

**Errors:**

| HTTP | message                                                         | What to do                                      |
| ---- | --------------------------------------------------------------- | ----------------------------------------------- |
| 401  | Session expired. Please login again. (`data.forceLogout: true`) | Clear the token → open login                    |
| 403  | Please complete registration to continue.                       | Send the user to complete their profile         |
| 409  | You already have an active subscription.                        | Show "You're already Pro". Don't open Checkout. |
| 422  | This plan is not available. / validation message                | Reload plans, show the message                  |
| 429  | Your previous request is still in progress. Please wait.        | Double click; ignore or retry after 2–3 s       |
| 502  | Could not start the payment. Please try again.                  | Show the message with a retry button            |
| 500  | Internal Server Error                                           | Generic error                                   |

---

### 3.4 Verify payment (auth)

Call this from Razorpay's **success handler** (section 4).

**API:** `POST /api/web/subscription/verify-payment`
**Auth:** Bearer token

**Request:** send the 3 values Razorpay gives you, unchanged:

```json
{
  "razorpay_payment_id": "pay_XXXXXXXXXXXX",
  "razorpay_subscription_id": "sub_XXXXXXXXXXXX",
  "razorpay_signature": "9ef4dffbfd84f1318f6739a3ce19f9d85851857ae648f114332d8401e0949a3d"
}
```

**Response 200:**

```json
{
  "status": true,
  "message": "Payment verified. Your subscription is active.",
  "data": {
    "isPremium": true,
    "status": "active",
    "platform": "web",
    "purchaseDate": "23 Dec 2026 06:35 PM",
    "expiryDate": "23 Mar 2027 06:35 PM",
    "autoRenewing": true,
    "plan": { "title": "3 Months", "badge": "Best value", "durationDays": 90 }
  }
}
```

**Errors:**

| HTTP | message                                                      | What to do                                                                                               |
| ---- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| 401  | Session expired…                                             | Payment is still safe (see the note below). Ask the user to log in again.                                |
| 404  | Checkout session not found.                                  | Payment doesn't belong to this user. Show an error and contact support.                                  |
| 422  | Payment verification failed.                                 | Show "We couldn't verify your payment. If money was deducted, it will be activated shortly or refunded." |
| 429  | Your payment is being processed. Please refresh in a moment. | Show a "Processing…" state and retry once after ~3 s                                                     |
| 500  | Could not activate… / Internal Server Error                  | Same message as 422 + support contact                                                                    |

**Important:** even if this call fails (network drop, tab closed), the backend also
receives the payment from Razorpay **webhooks** and activates Pro automatically.
Never tell the user "payment failed" after Razorpay's success handler ran. Say
"processing" instead.

---

### 3.5 Cancel subscription (auth)

**API:** `POST /api/web/subscription/cancel`
**Auth:** Bearer token

**Request:** none (empty body)

**Response 200:**

```json
{
  "status": true,
  "message": "Subscription cancelled. Premium stays active until 23 Mar 2027 06:35 PM.",
  "data": {
    "isPremium": true,
    "status": "cancelled",
    "platform": "web",
    "purchaseDate": "23 Dec 2026 06:35 PM",
    "expiryDate": "23 Mar 2027 06:35 PM",
    "autoRenewing": false,
    "plan": { "title": "3 Months", "badge": "Best value", "durationDays": 90 }
  }
}
```

**Notes:**

- Renewals stop. Pro stays until `expiryDate` (`isPremium: true`).
- Show a confirm dialog before calling: "Cancel auto-renewal? You keep Pro until {expiryDate}."
- Only website (Razorpay) subscriptions can be cancelled here. App store subscriptions are cancelled in the Play Store / App Store.

**Errors:**

| HTTP | message                                                        |
| ---- | -------------------------------------------------------------- |
| 404  | No active website subscription to cancel.                      |
| 429  | Your request is being processed. Please try again in a moment. |
| 502  | Could not cancel the subscription. Please try again.           |

---

## 4. Razorpay Checkout integration

1. Load `https://checkout.razorpay.com/v1/checkout.js` on the plans page.
2. After `create-checkout-session` succeeds, create Razorpay Checkout with:
   - **all fields of `data.checkout`** (key, subscription_id, name, description, prefill, notes)
   - `theme.color`: brand green (`#00B249`), optional
   - `handler`: success callback. It receives
     `{ razorpay_payment_id, razorpay_subscription_id, razorpay_signature }`. Send them to **verify-payment**.
   - `modal.ondismiss`: user closed the popup. Re-enable the Continue button; no error.
3. Listen to the `payment.failed` event. Show `error.description` and let the user retry.
4. Call `.open()`.

**Do not:**

- send an `amount` or `order_id`. Subscriptions use `subscription_id` only.
- treat the popup's success as final. Always call **verify-payment**.
- hard-code the Razorpay key. Always use `checkout.key` from the API (test vs live is decided by the backend).

---

## 5. UI states to handle

| State                    | UI                                                                           |
| ------------------------ | ---------------------------------------------------------------------------- |
| Plans loading            | Skeleton cards                                                               |
| Not logged in → Continue | Open `/login`; after login (and onboarding), continue with the selected plan automatically |
| Creating session         | Disable Continue, show spinner (prevents double clicks)                      |
| Razorpay popup open      | —                                                                            |
| Popup closed             | Re-enable button, no error                                                   |
| Payment failed           | Show the error; keep the plan selected; allow retry                          |
| Verifying                | "Confirming your payment…" (don't let the user close or refresh)             |
| Verified                 | Success screen: plan title + "Pro active until {expiryDate}"                 |
| Already Pro              | Current plan card instead of the plans (`website-current-plan-api.md`)       |
| Already Pro (409)        | "You're already a Pro member", then the current plan card                    |
| Cancelled                | "Auto-renew off. Pro until {expiryDate}"                                     |

---

## 6. Testing (test mode)

- **Local prototype** (working reference of this whole flow, plain HTML + fetch):
  `http://127.0.0.1:8010/prototype/razorpay-subscription`. Open DevTools → Network to see every call.
- **Test cards for subscriptions** (any future expiry, any CVV, OTP of 4–10 digits → success):

| Card                | Network                          |
| ------------------- | -------------------------------- |
| 4718 6091 0820 4366 | Visa, domestic (recommended)     |
| 5104 0155 5555 5558 | Mastercard, international credit |
| 5104 0600 0000 0008 | Mastercard, international debit  |

- To test a failure: on Razorpay's mock bank page choose **Failure**, or enter an OTP shorter than 4 digits.
- Source: https://razorpay.com/docs/payments/subscriptions/test/

---

## 7. Checklist

- [ ] Plans page renders from `/plans` + `/pro-content` (no hard-coded plans or texts)
- [ ] Popular plan pre-selected; null badge / strike / discount hidden
- [ ] Continue → login if needed → create-checkout-session
- [ ] Razorpay Checkout opens with `data.checkout`
- [ ] Success handler → verify-payment → success screen
- [ ] Popup close, payment failure, 401, 409, 429, 502 handled
- [ ] Continue button disabled while a request is running
- [ ] Token sent as `Authorization: Bearer`; stored in an httpOnly cookie once login is live
- [ ] Cancel with confirm dialog

## 8. Coming later (not available yet)

- Website OTP login APIs (send OTP / verify OTP → token)
- ~~"My subscription" status API~~ Available: `GET /api/web/subscription/history`, used by `/profile/subscription`
