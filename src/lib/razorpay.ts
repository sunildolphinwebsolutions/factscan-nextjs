import type { RazorpayConstructor } from "@/types/razorpay";

/** Razorpay Standard Checkout script (the current official web checkout). */
export const RAZORPAY_CHECKOUT_SRC =
  "https://checkout.razorpay.com/v1/checkout.js";

/** Shared id so `<RazorpayScript />` (next/script) and the loader below reuse one tag. */
export const RAZORPAY_SCRIPT_ID = "razorpay-checkout-js";

export const RAZORPAY_THEME_COLOR = "#00B249";

const LOAD_TIMEOUT_MS = 15_000;

let loadPromise: Promise<RazorpayConstructor> | null = null;

/**
 * Resolves with `window.Razorpay`, loading the checkout script only if the
 * page has not loaded it yet. Safe to call many times: one network request.
 */
export function loadRazorpay(): Promise<RazorpayConstructor> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Razorpay can only load in the browser."));
  }
  if (window.Razorpay) {
    return Promise.resolve(window.Razorpay);
  }
  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = new Promise<RazorpayConstructor>((resolve, reject) => {
    let script = document.getElementById(
      RAZORPAY_SCRIPT_ID
    ) as HTMLScriptElement | null;

    if (!script) {
      script = document.createElement("script");
      script.id = RAZORPAY_SCRIPT_ID;
      script.src = RAZORPAY_CHECKOUT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }

    const cleanup = () => {
      window.clearTimeout(timer);
      script?.removeEventListener("load", onLoad);
      script?.removeEventListener("error", onError);
    };
    const fail = () => {
      cleanup();
      loadPromise = null; // allow a retry on the next click
      reject(
        new Error(
          "Could not load the payment window. Check your connection and try again."
        )
      );
    };
    const onLoad = () => {
      cleanup();
      if (window.Razorpay) {
        resolve(window.Razorpay);
      } else {
        fail();
      }
    };
    const onError = () => fail();
    const timer = window.setTimeout(fail, LOAD_TIMEOUT_MS);

    script.addEventListener("load", onLoad);
    script.addEventListener("error", onError);

    // The tag may have finished loading between the checks above.
    if (window.Razorpay) {
      onLoad();
    }
  });

  return loadPromise;
}
