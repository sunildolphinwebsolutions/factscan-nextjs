# FactsScan Website: Current Plan API

Returns the logged-in customer's current plan, including free Pro access (free trial, coupon, campaign, admin account).

- **API:** `{API_BASE_URL}/api/web/subscription/current-plan`
- **Method:** `GET`
- **Headers:** `Accept: application/json`, `Authorization: Bearer {token}`

All samples use example values.

## Key rules

1. Use `is_premium` to decide whether the customer has Pro access.
2. `is_premium: true` does not always mean a paid plan. See the table below.
3. `plan`, `platform`, `purchase_date` and `expiry_date` can be `null` even when `is_premium` is `true`.
4. Show buttons only from `actions`. A campaign customer is premium but can still buy a plan.
5. Every key is always present in a 200 response.

## When is `is_premium` true?

| Case | `premium_source` | `plan` | `expiry_date` |
|---|---|---|---|
| Paid plan | `subscription` | Object, both free flags `false` | End of the current period |
| Free trial (Google Play / App Store) | `subscription` | Object, `is_free_trial: true`, `price: "FREE"` | Trial end date |
| Free coupon | `free_coupon` | Object, `is_free: true`, `price: "FREE"` | Coupon end date |
| Campaign (free Pro offer) | `campaign` | Object, `is_free: true`, `price: "FREE"` | Offer end date, or the customer's own end date for new-user campaigns |
| Admin account | `admin` | `null` | `null` |

- A free trial has no `premium_source` of its own. Check `plan.is_free_trial`.
- `admin` means the customer's own account type is admin. It does not mean "Pro given by an admin".
- An admin with an active order gets that order's details instead of `admin`.
- `premium_source` can be `null` while `is_premium` is `true`, if the last order is `halted`, `on_hold` or `paused` but its expiry date has not passed. Show `message` in this case.

## Response fields (`data`)

| Field | Type | Description |
|---|---|---|
| `is_premium` | boolean | Customer has Pro access |
| `premium_source` | string / null | `subscription`, `free_coupon`, `campaign`, `admin` or `null` |
| `state` | string | See [States](#states) |
| `message` | string | Text to show to the customer |
| `platform` | string / null | `web`, `android`, `ios`, or `null` when there is no order |
| `plan` | object / null | `title`, `price`, `duration_days`, `badge`, `is_free`, `is_free_trial` |
| `purchase_date` | string / null | Format: `30 Dec 2026 10:15 AM` |
| `expiry_date` | string / null | Same format |
| `next_billing_date` | string / null | Only for an auto-renewing plan |
| `auto_renewing` | boolean | Plan renews automatically |
| `other_active_platforms` | array | Other platforms where the customer also has an active plan, e.g. `["android"]` |
| `actions.show_cancel_button` | boolean | `true` only for a website plan that can be cancelled |
| `actions.show_buy_button` | boolean | Show the plans / buy button |

Inside `plan`, `price`, `duration_days` and `badge` can be `null`.

## States

| `state` | Meaning |
|---|---|
| `active` | Plan or free access is active |
| `cancelled` | Cancelled, but Pro continues until `expiry_date` |
| `grace_period` | Payment is being retried, Pro continues |
| `halted` | Website plan payments failed |
| `on_hold` | Store payment failed |
| `paused` | Plan is paused in the store |
| `pending` | Payment is not completed yet |
| `revoked` | Subscription was revoked |
| `expired` | Last plan has ended |
| `never_subscribed` | No plan so far |

## Sample responses (200)

### 1. Paid website plan

```json
{
  "status": true,
  "message": "Your plan renews on 30 Jan 2027 10:15 AM.",
  "data": {
    "is_premium": true,
    "premium_source": "subscription",
    "state": "active",
    "message": "Your plan renews on 30 Jan 2027 10:15 AM.",
    "platform": "web",
    "plan": {
      "title": "1 Month",
      "price": "₹79",
      "duration_days": 30,
      "badge": "Most Popular",
      "is_free": false,
      "is_free_trial": false
    },
    "purchase_date": "30 Dec 2026 10:15 AM",
    "expiry_date": "30 Jan 2027 10:15 AM",
    "next_billing_date": "30 Jan 2027 10:15 AM",
    "auto_renewing": true,
    "other_active_platforms": [],
    "actions": {
      "show_cancel_button": true,
      "show_buy_button": false
    }
  }
}
```

### 2. Free trial (Google Play / App Store)

```json
{
  "status": true,
  "message": "You are on a free trial. After 30 Jan 2027 10:15 AM, your plan continues at the regular price.",
  "data": {
    "is_premium": true,
    "premium_source": "subscription",
    "state": "active",
    "message": "You are on a free trial. After 30 Jan 2027 10:15 AM, your plan continues at the regular price.",
    "platform": "android",
    "plan": {
      "title": "1 Month Free Trial",
      "price": "FREE",
      "duration_days": 30,
      "badge": null,
      "is_free": false,
      "is_free_trial": true
    },
    "purchase_date": "30 Dec 2026 10:15 AM",
    "expiry_date": "30 Jan 2027 10:15 AM",
    "next_billing_date": "30 Jan 2027 10:15 AM",
    "auto_renewing": true,
    "other_active_platforms": [],
    "actions": {
      "show_cancel_button": false,
      "show_buy_button": false
    }
  }
}
```

### 3. Free coupon

```json
{
  "status": true,
  "message": "Free Pro access until 29 Jan 2027 10:15 AM.",
  "data": {
    "is_premium": true,
    "premium_source": "free_coupon",
    "state": "active",
    "message": "Free Pro access until 29 Jan 2027 10:15 AM.",
    "platform": "android",
    "plan": {
      "title": "1 Month Free",
      "price": "FREE",
      "duration_days": 30,
      "badge": null,
      "is_free": true,
      "is_free_trial": false
    },
    "purchase_date": "30 Dec 2026 10:15 AM",
    "expiry_date": "29 Jan 2027 10:15 AM",
    "next_billing_date": null,
    "auto_renewing": false,
    "other_active_platforms": [],
    "actions": {
      "show_cancel_button": false,
      "show_buy_button": false
    }
  }
}
```

### 4. Campaign (free Pro offer)

`message` is the campaign's own description when it has one.

```json
{
  "status": true,
  "message": "Free Pro access until 15 Jan 2027 12:00 AM.",
  "data": {
    "is_premium": true,
    "premium_source": "campaign",
    "state": "active",
    "message": "Free Pro access until 15 Jan 2027 12:00 AM.",
    "platform": null,
    "plan": {
      "title": "New Year Offer",
      "price": "FREE",
      "duration_days": 15,
      "badge": null,
      "is_free": true,
      "is_free_trial": false
    },
    "purchase_date": "31 Dec 2026 12:00 AM",
    "expiry_date": "15 Jan 2027 12:00 AM",
    "next_billing_date": null,
    "auto_renewing": false,
    "other_active_platforms": [],
    "actions": {
      "show_cancel_button": false,
      "show_buy_button": true
    }
  }
}
```

### 5. Admin account

```json
{
  "status": true,
  "message": "You have full Pro access.",
  "data": {
    "is_premium": true,
    "premium_source": "admin",
    "state": "active",
    "message": "You have full Pro access.",
    "platform": null,
    "plan": null,
    "purchase_date": null,
    "expiry_date": null,
    "next_billing_date": null,
    "auto_renewing": false,
    "other_active_platforms": [],
    "actions": {
      "show_cancel_button": false,
      "show_buy_button": false
    }
  }
}
```

### 6. Never subscribed

```json
{
  "status": true,
  "message": "You are on the free plan. Upgrade to Pro to unlock everything.",
  "data": {
    "is_premium": false,
    "premium_source": null,
    "state": "never_subscribed",
    "message": "You are on the free plan. Upgrade to Pro to unlock everything.",
    "platform": null,
    "plan": null,
    "purchase_date": null,
    "expiry_date": null,
    "next_billing_date": null,
    "auto_renewing": false,
    "other_active_platforms": [],
    "actions": {
      "show_cancel_button": false,
      "show_buy_button": true
    }
  }
}
```

## Errors

| HTTP | When | `data` | What to do |
|---|---|---|---|
| 401 | Token missing, invalid or expired | `{ "forceLogout": true }` | Log out and open login |
| 401 | Account deleted | `{ "forceDelete": true }` | Log out |
| 401 | Account restricted | `{ "SpamUserDetected": true }` | Log out and show `message` |
| 403 | Guest account | `{ "requireRegistration": true }` | Open registration |
| 500 | Server error | `""` | Show a general error |

Example (401):

```json
{
  "status": false,
  "message": "Session expired. Please login again.",
  "data": {
    "forceLogout": true
  }
}
```
