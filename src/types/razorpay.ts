import type {
  RazorpaySubscriptionCheckout,
  VerifyPaymentPayload,
} from "./subscription";

/**
 * Razorpay Standard Checkout options for a subscription payment.
 * Subscriptions use `subscription_id` only: never pass `amount` or `order_id`.
 * @see https://razorpay.com/docs/payments/subscriptions/integration-guide/
 */
export interface RazorpaySubscriptionOptions
  extends RazorpaySubscriptionCheckout {
  theme?: { color?: string };
  handler: (response: VerifyPaymentPayload) => void;
  modal?: {
    ondismiss?: () => void;
    escape?: boolean;
    confirm_close?: boolean;
  };
}

export interface RazorpayPaymentFailedResponse {
  error: {
    code: string;
    description: string;
    source?: string;
    step?: string;
    reason?: string;
    metadata?: {
      payment_id?: string;
      order_id?: string;
    };
  };
}

export interface RazorpayInstance {
  open: () => void;
  close: () => void;
  on: (
    event: "payment.failed",
    callback: (response: RazorpayPaymentFailedResponse) => void
  ) => void;
}

export type RazorpayConstructor = new (
  options: RazorpaySubscriptionOptions
) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}
