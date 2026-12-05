"use client";
import { useMemo, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  AddressElement,
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { IoClose } from "react-icons/io5";
import { useTranslation } from "@/components/context/TranslationContext";

const CheckoutForm = ({ customerEmail, onConfirmed }) => {
  const t = useTranslation();
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || submitting) return;

    setSubmitting(true);
    setErrorMessage("");
    try {
      const { error } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
        confirmParams: { return_url: window.location.href },
      });
      if (error) {
        setErrorMessage(error.message || t("paymentFailed"));
        return;
      }
      // Stripe's client result is not proof of payment; the parent verifies server-side
      await onConfirmed();
    } catch (error) {
      console.error("Stripe confirm error:", error);
      setErrorMessage(t("unexpectedErrorOccurred"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-4 overflow-y-auto px-4 pb-4 sm:px-6">
        {/* Billing address is required for India export compliance, PaymentSheet skips it by default */}
        <AddressElement options={{ mode: "billing" }} />
        <PaymentElement
          options={{ defaultValues: { billingDetails: { email: customerEmail } } }}
        />
        {errorMessage && (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage}
          </p>
        )}
      </div>
      {/* Outside the scroll area so the button stays visible while the fields scroll */}
      <div className="border-t border-border px-4 py-3 sm:px-6 sm:py-4">
        <button
          type="submit"
          disabled={!stripe || submitting}
          className="primaryBg w-full rounded-xl py-3 font-semibold text-white hover:opacity-90 disabled:opacity-60 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {submitting ? t("processing") : t("payNow")}
        </button>
      </div>
    </form>
  );
};

const StripeCheckoutDialog = ({ sdkPayload, onConfirmed, onClose }) => {
  const t = useTranslation();
  const publishableKey = sdkPayload?.publishable_key;
  const clientSecret = sdkPayload?.client_secret;

  const stripePromise = useMemo(
    () => (publishableKey ? loadStripe(publishableKey) : null),
    [publishableKey]
  );

  if (!stripePromise || !clientSecret) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("paymentDetails")}
        className="relative flex max-h-full w-full max-w-md flex-col rounded-2xl border border-border bg-card text-foreground shadow-soft-lg"
      >
        <div className="flex items-center justify-between px-4 pt-4 pb-2 sm:px-6 sm:pt-6">
          <h2 className="text-lg font-bold text-foreground sm:text-xl">{t("paymentDetails")}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={t("close")}
          >
            <IoClose size={22} />
          </button>
        </div>
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <CheckoutForm
            customerEmail={sdkPayload?.customer_email}
            onConfirmed={onConfirmed}
          />
        </Elements>
      </div>
    </div>
  );
};

export default StripeCheckoutDialog;
