import { load as loadCashfree } from "@cashfreepayments/cashfree-js";

const RAZORPAY_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

let razorpayScriptPromise = null;

const loadRazorpayScript = () => {
  if (typeof window !== "undefined" && window.Razorpay) return Promise.resolve();
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_URL;
    script.onload = resolve;
    script.onerror = () => {
      // Allow a retry on the next attempt instead of caching the failure
      razorpayScriptPromise = null;
      script.remove();
      reject(new Error("Failed to load Razorpay checkout"));
    };
    document.body.appendChild(script);
  });
  return razorpayScriptPromise;
};

/**
 * Opens Razorpay's checkout modal for the given sdk_payload.
 * Resolves true once the user has paid, false if the modal is dismissed.
 * A failed attempt is left to Razorpay's own retry UI, so it never resolves early.
 */
export const openRazorpayCheckout = async (payload) => {
  await loadRazorpayScript();

  return new Promise((resolve) => {
    const options = {
      key: payload.key_id,
      order_id: payload.order_id,
      // Already in the smallest unit, so it is passed through untouched
      amount: payload.amount,
      currency: payload.currency,
      description: payload.description,
      prefill: {
        name: payload.customer_name,
        email: payload.customer_email,
        // Null in demo mode, where stored numbers are masked
        ...(payload.customer_phone ? { contact: payload.customer_phone } : {}),
      },
      handler: (response) =>
        resolve({
          razorpay_payment_id: response?.razorpay_payment_id || "",
          razorpay_order_id: response?.razorpay_order_id || "",
          razorpay_signature: response?.razorpay_signature || "",
        }),
      modal: { ondismiss: () => resolve(false) },
    };
    new window.Razorpay(options).open();
  });
};

/**
 * Opens Cashfree's checkout modal for the given sdk_payload.
 * Resolves true once the user has paid, false on error or dismissal.
 */
export const openCashfreeCheckout = async (payload) => {
  // Cashfree rejects the session if the SDK mode does not match its environment
  const cashfree = await loadCashfree({ mode: payload.environment });
  const result = await cashfree.checkout({
    paymentSessionId: payload.payment_session_id,
    redirectTarget: "_modal",
  });
  return !result?.error && !!result?.paymentDetails;
};
