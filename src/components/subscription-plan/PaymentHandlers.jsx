import {
  createAllPaymentIntentApi,
  paymentTransactionFailApi,
  verifyPaymentApi,
  verifyRazorpayPaymentApi,
} from "@/api/apiRoutes";
import StripeCheckoutDialog from "./StripeCheckoutDialog";
import { openCashfreeCheckout, openRazorpayCheckout } from "./sdkCheckouts";
import { useTranslation } from "../context/TranslationContext";
import toast from "react-hot-toast";
import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/utils/analytics";

/**
 * Opens a centered popup window with the given URL.
 * @param {string} url - The URL to open
 * @param {string} name - The window name
 * @param {number} width - Popup width
 * @param {number} height - Popup height
 * @returns {Window|null} - The opened window reference
 */
const openCenteredPopup = (url, name = "PaymentPopup", width = 600, height = 700) => {
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;

  const features = [
    `width=${width}`,
    `height=${height}`,
    `left=${left}`,
    `top=${top}`,
    `scrollbars=yes`,
    `resizable=yes`,
    `status=yes`,
    `toolbar=no`,
    `menubar=no`,
    `location=no`,
  ].join(",");

  return window.open(url, name, features);
};

const VERIFY_POLL_INTERVAL_MS = 500;
const VERIFY_MAX_POLLS = 40;
const AMOUNT_TOO_LOW_KEY = "paymentAmountTooLowForGateway";
const SDK_GATEWAYS = ["stripe", "razorpay", "cashfree"];

const PaymentHandlers = ({
  priceData,
  payAsYouGoId,
  setLoading = null,
  router,
  push,
  onPaymentSuccess,
  onPaymentFailed,
  onPaymentPopupClosed,
}) => {
  const t = useTranslation();
  const popupRef = useRef(null);
  const listenerRef = useRef(null);
  const cleanupListenerRef = useRef(null);
  const successTimerRef = useRef(null);
  const isMountedRef = useRef(true);
  const [processing, setProcessing] = useState(false);
  const pollCancelledRef = useRef(false);
  const [stripeSession, setStripeSession] = useState(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
        successTimerRef.current = null;
      }
    };
  }, []);

  // Build payment params based on whether this is a pay-as-you-go or package purchase
  const getPaymentParams = (payment_method, overrideBillingMetadata = null) => {
    const params = {
      platform_type: "web",
      payment_method,
    };
    if (payAsYouGoId) {
      params.pay_as_you_go_id = payAsYouGoId;
    } else {
      params.package_id = priceData?.id;
    }
    const billingMeta = overrideBillingMetadata || priceData?.billingMetadata;
    if (billingMeta) {
      if (billingMeta.buyer_state) params.buyer_state = billingMeta.buyer_state;
      if (billingMeta.buyer_gstin) params.buyer_gstin = billingMeta.buyer_gstin;
      if (billingMeta.coupon_code) params.coupon_code = billingMeta.coupon_code;
    }
    return params;
  };

  const normalizePaymentMessage = (payload) => {
    if (!payload) return null;

    if (typeof payload === "string") {
      try {
        return normalizePaymentMessage(JSON.parse(payload));
      } catch (error) {
        return { status: payload };
      }
    }

    const status =
      payload.status ??
      payload.payment_status ??
      payload.paymentStatus ??
      payload.event ??
      payload.result;

    return {
      ...payload,
      status: typeof status === "string" ? status.toLowerCase() : status,
    };
  };

  const isSuccessfulPaymentStatus = (status) => {
    const normalizedStatus = String(status || "").toLowerCase();
    return ["success", "successful", "completed", "charge.completed"].includes(normalizedStatus);
  };

  const isFailedPaymentStatus = (status) => {
    const normalizedStatus = String(status || "").toLowerCase();
    return ["failed", "failure", "cancelled", "canceled", "error"].includes(normalizedStatus);
  };

  /**
   * Cleans up the message event listener.
   */
  if (!cleanupListenerRef.current) {
    cleanupListenerRef.current = () => {
      if (listenerRef.current) {
        window.removeEventListener("message", listenerRef.current);
        listenerRef.current = null;
      }
    };
  }

  const cleanupListener = cleanupListenerRef.current;

  // The handler owns the full-screen loader, so callers whose own loading flag drives something else (e.g. a skeleton) can omit setLoading
  const updateLoading = (value) => {
    setProcessing(value);
    setLoading?.(value);
  };

  const finishSuccess = (paymentMethod, transactionId) => {
    toast.success(t("paymentSuccessfull"));
    updateLoading(false);
    trackEvent(
      'purchase',
      {
        transaction_id: transactionId,
        value: priceData?.price,
        item_category: priceData?.package_type,
      },
      { clarity: true }
    );
    if (onPaymentSuccess) {
      // Promise.resolve(onPaymentSuccess(paymentMethod, transactionId)).catch((error) => {
      //   console.error("Error in onPaymentSuccess callback:", error);
      // });
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
      successTimerRef.current = setTimeout(() => {
        successTimerRef.current = null;
        if (!isMountedRef.current) return;
        try {
          onPaymentSuccess(paymentMethod, transactionId);
        } catch (error) {
          console.error("Error in onPaymentSuccess callback:", error);
        }
      }, 1500); // Delay to ensure any backend processing is completed
    } else {
      // Default: navigate to transaction history
      push(`/${router?.asPath?.includes("/user/") ? "user/transaction-history" : "agent/transaction-history"}`);
    }
  };

  // The fail API is only for abandoned SDK sessions (cancelSdkPayment); a webview gateway settles its own failures on the backend
  const finishFailure = (paymentMethod, transactionId) => {
    toast.error(t("paymentFailed") || "Payment failed. Please try again.");
    updateLoading(false);

    if (onPaymentFailed) {
      Promise.resolve(onPaymentFailed(paymentMethod, transactionId)).catch((error) => {
        console.error("Error in onPaymentFailed callback:", error);
      });
    }
  };

  /**
   * Opens the payment URL in a centered popup and listens for postMessage events.
   * @param {string} paymentUrl - The checkout URL
   * @param {string} paymentMethod - The payment method name (e.g. "stripe", "razorpay")
   * @param {string|number} transactionId - The payment_transaction_id from the API response
   */
  const openPaymentPopup = (paymentUrl, paymentMethod, transactionId) => {
    // Clean up any previous listener
    cleanupListener();

    // Close any previously opened popup
    if (popupRef.current && !popupRef.current.closed) {
      popupRef.current.close();
    }

    let expectedOrigin = process.env.NEXT_PUBLIC_API_URL;
    try {
      if (expectedOrigin) expectedOrigin = new URL(expectedOrigin).origin;
    } catch {
      // Keep raw env value as fallback
    }

    // Create and attach the message listener before opening popup to avoid race conditions
    const messageListener = (event) => {
      if (event.origin !== expectedOrigin) {
        console.warn("Ignored postMessage from unknown origin:", event.origin);
        return;
      }

      const data = normalizePaymentMessage(event.data);
      if (!data?.status) return;

      const { status } = data;

      if (isSuccessfulPaymentStatus(status)) {
        cleanupListener();
        if (popup && !popup.closed) popup.close();
        finishSuccess(paymentMethod, transactionId);
      } else if (isFailedPaymentStatus(status)) {
        cleanupListener();
        if (popup && !popup.closed) popup.close();
        finishFailure(paymentMethod, transactionId);
      }
    };

    listenerRef.current = messageListener;
    window.addEventListener("message", messageListener);

    // Open the popup after listener is attached
    const popup = openCenteredPopup(paymentUrl, `${paymentMethod}_payment`);
    popupRef.current = popup;

    if (!popup) {
      cleanupListener();
      toast.error(t("popupBlocked"));
      updateLoading(false);
      if (onPaymentFailed) {
        Promise.resolve(onPaymentFailed(paymentMethod, transactionId)).catch((error) => {
          console.error("Error in onPaymentFailed callback:", error);
        });
      }
      return;
    }

    // Also poll to detect if user manually closes the popup
    const pollTimer = setInterval(() => {
      if (popup.closed) {
        clearInterval(pollTimer);
        // Only clean up if the listener is still active (meaning no success/failed was received)
        if (listenerRef.current === messageListener) {
          cleanupListener();
          updateLoading(false);
          if (onPaymentFailed) {
            Promise.resolve(onPaymentFailed(paymentMethod, transactionId)).catch((error) => {
              console.error("Error in onPaymentFailed callback:", error);
            });
          }
          // A gateway page can close its own popup after paying without sending a message, so the screen gets to refresh its data without us claiming success
          onPaymentPopupClosed?.(paymentMethod, transactionId);
        }
      }
    }, 1000);
  };

  const notifyPaymentFailed = (paymentMethod, transactionId) => {
    if (!onPaymentFailed) return;
    Promise.resolve(onPaymentFailed(paymentMethod, transactionId)).catch((error) => {
      console.error("Error in onPaymentFailed callback:", error);
    });
  };

  // An SDK session stays payable after its sheet closes, so the abandoned transaction must be cancelled server-side
  const cancelSdkPayment = async (paymentMethod, transactionId) => {
    try {
      const res = await paymentTransactionFailApi({ payment_transaction_id: String(transactionId) });
      // The payment landed before the cancel did, so the package is already active
      if (res?.data?.status === "succeeded") {
        finishSuccess(paymentMethod, transactionId);
        return;
      }
    } catch (error) {
      console.error("Error cancelling payment:", error);
      try {
        // "Already succeeded" comes back as an error, so check the real state before calling it a cancel
        const verified = await verifyPaymentApi({ payment_transaction_id: String(transactionId) });
        if (verified?.data?.status === "succeeded") {
          finishSuccess(paymentMethod, transactionId);
          return;
        }
      } catch (verifyError) {
        console.error("Error verifying cancelled payment:", verifyError);
      }
    }
    notifyPaymentFailed(paymentMethod, transactionId);
  };

  const handleStripeDialogClose = () => {
    pollCancelledRef.current = true;
    const session = stripeSession;
    setStripeSession(null);
    updateLoading(false);
    if (session) cancelSdkPayment("stripe", session.transactionId);
  };

  const isVerifyPending = (res) =>
    res?.data?.status === "pending" ||
    res?.data?.payment_transaction?.payment_status === "pending";

  // A gateway's client-side result is not proof of payment, so the backend confirms it before we unlock anything.
  // Resolves true once verification settled, false if it was cancelled or errored.
  const verifyAndFinish = async (paymentMethod, transactionId, gatewayPayload = null) => {
    pollCancelledRef.current = false;
    updateLoading(true);
    try {
      if (
        paymentMethod === "razorpay" &&
        gatewayPayload?.razorpay_payment_id &&
        gatewayPayload?.razorpay_order_id &&
        gatewayPayload?.razorpay_signature
      ) {
        const verifyRes = await verifyRazorpayPaymentApi({
          payment_transaction_id: String(transactionId),
          razorpay_payment_id: gatewayPayload.razorpay_payment_id,
          razorpay_order_id: gatewayPayload.razorpay_order_id,
          razorpay_signature: gatewayPayload.razorpay_signature,
        });
        if (pollCancelledRef.current) return false;
        if (verifyRes && !verifyRes.error) {
          finishSuccess(paymentMethod, transactionId);
          return true;
        }
        if (verifyRes?.message) {
          toast.error(verifyRes.message);
          updateLoading(false);
          notifyPaymentFailed(paymentMethod, transactionId);
        } else {
          finishFailure(paymentMethod, transactionId);
        }
        return true;
      }

      const verifyParams = {
        payment_transaction_id: String(transactionId),
        ...(gatewayPayload && typeof gatewayPayload === "object" ? gatewayPayload : {}),
      };
      // Pending means the webhook hasn't landed yet, so keep checking until it settles or we give up
      let res = await verifyPaymentApi(verifyParams);
      for (let attempt = 0; attempt < VERIFY_MAX_POLLS && isVerifyPending(res); attempt++) {
        await new Promise((resolve) => setTimeout(resolve, VERIFY_POLL_INTERVAL_MS));
        if (pollCancelledRef.current) return false;
        res = await verifyPaymentApi(verifyParams);
      }
      if (pollCancelledRef.current) return false;

      if (res?.data?.status === "succeeded") {
        finishSuccess(paymentMethod, transactionId);
      } else if (isVerifyPending(res)) {
        updateLoading(false);
        toast(t("paymentPending"));
      } else {
        finishFailure(paymentMethod, transactionId);
      }
      return true;
    } catch (error) {
      console.error("Verify payment error:", error);
      toast.error(error?.response?.data?.message || t("unexpectedErrorOccurred"));
      updateLoading(false);
      return false;
    }
  };

  const handleStripeConfirmed = async () => {
    const settled = await verifyAndFinish("stripe", stripeSession.transactionId);
    if (settled) setStripeSession(null);
  };

  // Razorpay and Cashfree open their own modal, so only the verify step is ours
  const launchHostedSdk = async (sdkPayload, transactionId) => {
    const paymentMethod = sdkPayload.gateway;
    const openCheckout = paymentMethod === "razorpay" ? openRazorpayCheckout : openCashfreeCheckout;
    // Drop the processing overlay so it doesn't sit behind the gateway's modal
    updateLoading(false);
    try {
      const paymentResult = await openCheckout(sdkPayload);
      if (!paymentResult) {
        await cancelSdkPayment(paymentMethod, transactionId);
        return;
      }
      updateLoading(true);
      await verifyAndFinish(
        paymentMethod,
        transactionId,
        typeof paymentResult === "object" ? paymentResult : null
      );
    } catch (error) {
      console.error(`${paymentMethod} SDK error:`, error);
      toast.error(t("unexpectedErrorOccurred"));
      updateLoading(false);
      await cancelSdkPayment(paymentMethod, transactionId);
    }
  };

  // Backend may send a translation key (e.g. amount too low for this gateway), which beats its English message
  const getApiErrorMessage = (data, fallback) => {
    const translated = data?.key ? t(data.key) : "";
    if (translated && translated !== data.key) return translated;
    return data?.message || fallback;
  };

  const createIntent = (paymentMethod, checkoutMode = "webview", overrideBillingMetadata = null) =>
    createAllPaymentIntentApi({
      ...getPaymentParams(paymentMethod, overrideBillingMetadata),
      checkout_mode: checkoutMode,
    });

  /**
   * Generic handler that creates a payment intent and opens the popup.
   * Stripe, Razorpay and Cashfree try SDK checkout first and fall back to the popup if the backend rejects it.
   * @param {string} paymentMethod - The payment method key
   * @param {object|null} overrideBillingMetadata - Optional synchronous billing metadata
   */
  const handlePayment = async (paymentMethod, overrideBillingMetadata = null) => {
    try {
      updateLoading(true);
      let res;
      if (SDK_GATEWAYS.includes(paymentMethod)) {
        try {
          res = await createIntent(paymentMethod, "sdk", overrideBillingMetadata);
        } catch (error) {
          // A too-low amount is a real error, not an SDK-unsupported 400, so a webview retry would only fail again
          const isSdkUnsupported =
            error?.response?.status === 400 && error?.response?.data?.key !== AMOUNT_TOO_LOW_KEY;
          if (!isSdkUnsupported) throw error;
          res = await createIntent(paymentMethod, "webview", overrideBillingMetadata);
        }
      } else {
        res = await createIntent(paymentMethod, "webview", overrideBillingMetadata);
      }

      if (!res?.error) {
        const intent = res?.data?.payment_intent;
        const sdkPayload = intent?.sdk_payload;
        const transactionId = intent?.payment_transaction_id || res?.data?.payment_transaction_id || intent?.id || "";

        if (sdkPayload?.gateway === "stripe") {
          // Drop the processing overlay so it doesn't cover the checkout dialog
          updateLoading(false);
          setStripeSession({ sdkPayload, transactionId });
          return;
        }
        if (sdkPayload?.gateway === "razorpay" || sdkPayload?.gateway === "cashfree") {
          await launchHostedSdk(sdkPayload, transactionId);
          return;
        }

        const paymentUrl = intent?.payment_url;
        if (paymentUrl) {
          openPaymentPopup(paymentUrl, paymentMethod, transactionId);
        } else {
          console.error(`No ${paymentMethod} payment link found:`, res?.message);
          toast.error(t("paymentLinkNotFound"));
          updateLoading(false);
        }
      } else {
        console.error(`${paymentMethod} API error:`, res?.message);
        toast.error(getApiErrorMessage(res, t("unexpectedErrorOccurred")));
        updateLoading(false);
      }
    } catch (error) {
      console.error(`${paymentMethod} payment error:`, error);
      toast.error(getApiErrorMessage(error?.response?.data, error?.message || t("unexpectedErrorOccurred")));
      updateLoading(false);
    }
  };

  // Individual payment method handlers (all use the same generic flow)
  const createPaymentIntent = (meta = null) => handlePayment("stripe", meta);
  const handleRazorpayPayment = (meta = null) => handlePayment("razorpay", meta);
  const handlePayStackPayment = (meta = null) => handlePayment("paystack", meta);
  const handlePaypalPayment = (meta = null) => handlePayment("paypal", meta);
  const handleFlutterwavePayment = (meta = null) => handlePayment("flutterwave", meta);
  const handleCashfreePayment = (meta = null) => handlePayment("cashfree", meta);
  const handlePhonepePayment = (meta = null) => handlePayment("phonepe", meta);
  const handleMidtransPayment = (meta = null) => handlePayment("midtrans", meta);
  const handleEasebuzzPayment = (meta = null) => handlePayment("easebuzz", meta);
  const handleInstamojoPayment = (meta = null) => handlePayment("instamojo", meta);
  const handleJuspayPayment = (meta = null) => handlePayment("juspay", meta);
  const handlePayglocalPayment = (meta = null) => handlePayment("payglocal", meta);
  // Plugin gateways (e.g. PayU) share the generic flow; the slug goes straight to payment_method, so no fixed list is checked
  const handlePluginPayment = (slug, meta = null) => handlePayment(slug, meta);

  const stripeCheckoutDialog = stripeSession ? (
    <StripeCheckoutDialog
      sdkPayload={stripeSession.sdkPayload}
      onConfirmed={handleStripeConfirmed}
      onClose={handleStripeDialogClose}
    />
  ) : null;

  // Rendered after the Stripe dialog so it covers it while verify-payment is in flight
  const paymentProcessingOverlay = processing ? (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card px-8 py-6 text-card-foreground shadow-card">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-border border-t-primary" />
        <p className="text-base font-medium text-foreground">{t("processingPayment")}</p>
      </div>
    </div>
  ) : null;

  return {
    paymentProcessingOverlay,
    stripeCheckoutDialog,
    createPaymentIntent,
    handlePayStackPayment,
    handlePaypalPayment,
    handleFlutterwavePayment,
    handleRazorpayPayment,
    handleCashfreePayment,
    handlePhonepePayment,
    handleMidtransPayment,
    handleEasebuzzPayment,
    handleInstamojoPayment,
    handleJuspayPayment,
    handlePayglocalPayment,
    handlePluginPayment,
    cleanupListener,
  };
};

export default PaymentHandlers;
