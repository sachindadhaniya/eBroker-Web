"use client";
import React, { useEffect } from "react";
import PaymentSelectionModal from "@/components/subscription-plan/PaymentSelectionModal";
import PaymentHandlers from "@/components/subscription-plan/PaymentHandlers";
import { useTranslation } from "@/components/context/TranslationContext";

/**
 * Reusable payment selection wrapper used by both AddProperty and AddProject.
 * Handles gateway activation checks, payment handler initialization, and modal rendering.
 */
const PaymentSelectionModalWrapper = ({
    payAsYouGoData,
    paymentSettingsData,
    showPaymentSelection,
    setShowPaymentSelection,
    paymentLoading,
    setPaymentLoading,
    router,
    websettings,
    priceData,
    CurrencySymbol,
    onPaymentSuccess,
    onPaymentFailed,
    onPaymentSelectionClose,
}) => {
    const t = useTranslation();

    // Payment gateway active checks
    const stripeActive = paymentSettingsData.some(
        (item) => item.type === "stripe_gateway" && item.data === "1"
    );
    const razorpayActive = paymentSettingsData.some(
        (item) => item.type === "razorpay_gateway" && item.data === "1"
    );
    const payStackActive = paymentSettingsData.some(
        (item) => item.type === "paystack_gateway" && item.data === "1"
    );
    const payPalActive = paymentSettingsData.some(
        (item) => item.type === "paypal_gateway" && item.data === "1"
    );
    const flutterwaveActive = paymentSettingsData.some(
        (item) => item.type === "flutterwave_status" && item.data === "1"
    );
    const bankTransferActive = paymentSettingsData.some(
        (item) => item.type === "bank_transfer_status" && item.data === "1"
    );
    const cashFreeActive = paymentSettingsData.some(
        (item) => item.type === "cashfree_gateway" && item.data === "1"
    );
    const midtransActive = paymentSettingsData.some(
        (item) => item.type === "midtrans_gateway" && item.data === "1"
    );
    const phonepeActive = paymentSettingsData.some(
        (item) => item.type === "phonepe_gateway" && item.data === "1"
    );
    const easebuzzActive = paymentSettingsData.some(
        (item) => item.type === "easebuzz_gateway" && item.data === "1"
    );
    const instamojoActive = paymentSettingsData.some(
        (item) => item.type === "instamojo_gateway" && item.data === "1"
    );
    const juspayActive = paymentSettingsData.some(
        (item) => item.type === "juspay_gateway" && item.data === "1"
    );
    const payglocalActive = paymentSettingsData.some(
        (item) => item.type === "payglocal_gateway" && item.data === "1"
    );

    const bankDetails = websettings?.bank_details;

    const hasActiveOnlinePayment = () => {
        return (
            stripeActive ||
            razorpayActive ||
            payStackActive ||
            payPalActive ||
            flutterwaveActive ||
            cashFreeActive ||
            phonepeActive ||
            midtransActive ||
            easebuzzActive ||
            instamojoActive ||
            juspayActive ||
            payglocalActive
        );
    };

    // Payment handlers with pay_as_you_go_id — now popup-based
    const {
        paymentProcessingOverlay,
        stripeCheckoutDialog,
        handleRazorpayPayment,
        handlePayStackPayment,
        handlePaypalPayment,
        handleFlutterwavePayment,
        createPaymentIntent,
        handleCashfreePayment,
        handlePhonepePayment,
        handleMidtransPayment,
        handleEasebuzzPayment,
        handleInstamojoPayment,
        handleJuspayPayment,
        handlePayglocalPayment,
        cleanupListener,
    } = PaymentHandlers({
        priceData: null,
        payAsYouGoId: payAsYouGoData?.id,
        setLoading: setPaymentLoading,
        router,
        onPaymentSuccess,
        onPaymentFailed,
    });

    // Clean up message listener on unmount
    useEffect(() => {
        return () => {
            cleanupListener();
        };
    }, [cleanupListener]);

    // Handle online payment selection — directly triggers the payment handler
    const handleOnlinePayment = (selectedGateway, billingMetadata = {}) => {
        setShowPaymentSelection(false);
        switch (selectedGateway) {
            case "stripe":
                if (stripeActive) createPaymentIntent(billingMetadata);
                break;
            case "razorpay":
                if (razorpayActive) handleRazorpayPayment(billingMetadata);
                break;
            case "paystack":
                if (payStackActive) handlePayStackPayment(billingMetadata);
                break;
            case "paypal":
                if (payPalActive) handlePaypalPayment(billingMetadata);
                break;
            case "flutterwave":
                if (flutterwaveActive) handleFlutterwavePayment(billingMetadata);
                break;
            case "cashfree":
                if (cashFreeActive) handleCashfreePayment(billingMetadata);
                break;
            case "phonepe":
                if (phonepeActive) handlePhonepePayment(billingMetadata);
                break;
            case "midtrans":
                if (midtransActive) handleMidtransPayment(billingMetadata);
                break;
            case "easebuzz":
                if (easebuzzActive) handleEasebuzzPayment(billingMetadata);
                break;
            case "instamojo":
                if (instamojoActive) handleInstamojoPayment(billingMetadata);
                break;
            case "juspay":
                if (juspayActive) handleJuspayPayment(billingMetadata);
                break;
            case "payglocal":
                if (payglocalActive) handlePayglocalPayment(billingMetadata);
                break;
            default:
                console.error("Unknown payment gateway:", selectedGateway);
        }
    };

    const handleModalClose = () => {
        setShowPaymentSelection(false);
    };

    const handleModalDismiss = () => {
        setShowPaymentSelection(false);
        onPaymentSelectionClose?.();
    };

    if (paymentLoading) {
        return (
            <>
                {stripeCheckoutDialog}
                {paymentProcessingOverlay || (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                        <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card px-8 py-6 text-card-foreground shadow-card">
                            <div className="h-12 w-12 animate-spin rounded-full border-4 border-muted border-t-primary" />
                            <p className="text-base font-medium text-foreground">{t("processingPayment")}</p>
                        </div>
                    </div>
                )}
            </>
        );
    }

    if (!showPaymentSelection) {
        return (
            <>
                {stripeCheckoutDialog}
                {paymentProcessingOverlay}
            </>
        );
    }

    return (
        <>
            <PaymentSelectionModal
                isOpen={showPaymentSelection}
                onClose={handleModalClose}
                onDismiss={handleModalDismiss}
                onOnlinePayment={handleOnlinePayment}
                stripeActive={stripeActive}
                razorpayActive={razorpayActive}
                payStackActive={payStackActive}
                payPalActive={payPalActive}
                flutterwaveActive={flutterwaveActive}
                cashFreeActive={cashFreeActive}
                phonepeActive={phonepeActive}
                midtransActive={midtransActive}
                easebuzzActive={easebuzzActive}
                instamojoActive={instamojoActive}
                juspayActive={juspayActive}
                payglocalActive={payglocalActive}
                bankDetails={bankDetails}
                bankTransferActive={bankTransferActive}
                hasOnlinePayment={hasActiveOnlinePayment()}
                payAsYouGoId={payAsYouGoData?.id}
                priceData={priceData}
                CurrencySymbol={CurrencySymbol}
            />
            {stripeCheckoutDialog}
            {paymentProcessingOverlay}
        </>
    );
};

export default PaymentSelectionModalWrapper;
