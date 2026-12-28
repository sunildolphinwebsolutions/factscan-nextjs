import Script from "next/script";
import { RAZORPAY_CHECKOUT_SRC, RAZORPAY_SCRIPT_ID } from "@/lib/razorpay";

/**
 * Preloads Razorpay Checkout during idle time on the plans page only, so the
 * popup opens instantly on "Continue". `loadRazorpay()` still waits for (or
 * loads) it if the user clicks first.
 */
export default function RazorpayScript() {
  return (
    <Script
      id={RAZORPAY_SCRIPT_ID}
      src={RAZORPAY_CHECKOUT_SRC}
      strategy="lazyOnload"
    />
  );
}
