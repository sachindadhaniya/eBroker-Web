import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  FaUniversity,
  FaArrowLeft, FaCopy,
  FaCloudUploadAlt,
  FaFileAlt,
  FaTimes,
  FaInfoCircle,
  FaCreditCard,
  FaCheckCircle,
  FaTag,
  FaShieldAlt
} from "react-icons/fa";
import Image from "next/image";
import ImageWithPlaceholder from "@/components/image-with-placeholder/ImageWithPlaceholder";
import toast from "react-hot-toast";
import { useDropzone } from "react-dropzone";
import {
  initiateBankTransferApi,
  getBillingConfigApi,
  applyBillingCouponApi
} from "@/api/apiRoutes";
import { useRouter } from "next/router";
import { useTranslation } from "../context/TranslationContext";
import { useStatesList } from "@/hooks/useStatesList";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Payment gateway icons - you may need to update these paths based on your actual asset structure
import stripeIcon from "@/assets/paymentIcons/stripe.png";
import razorpayIcon from "@/assets/paymentIcons/razorpay.png";
import paypalIcon from "@/assets/paymentIcons/paypal.png";
import paystackIcon from "@/assets/paymentIcons/paystack.png";
import flutterwaveIcon from "@/assets/paymentIcons/flutterwave.png";
import cashfreeIcon from "@/assets/paymentIcons/cashfree.png";
import phonepeIcon from "@/assets/paymentIcons/phonepe.png";
import midtransIcon from "@/assets/paymentIcons/midtrans.png";
import payuIcon from "@/assets/paymentIcons/payu.png";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";

const PaymentSelectionModal = ({
  isOpen,
  onClose,
  onDismiss,
  onOnlinePayment,
  stripeActive,
  razorpayActive,
  payStackActive,
  payPalActive,
  flutterwaveActive,
  bankDetails,
  bankTransferActive,
  hasOnlinePayment,
  packageId,
  payAsYouGoId,
  cashFreeActive,
  phonepeActive,
  midtransActive,
  easebuzzActive,
  instamojoActive,
  juspayActive,
  payglocalActive,
  priceData,
  CurrencySymbol,
  pluginGateways = []
}) => {
  const router = useRouter();
  const { push } = useLocalizedNavigate();
  const t = useTranslation();
  const lang = router?.query?.lang;

  const isRtl = useSSRSafeIsRTL();
  const webSettings = useSelector((state) => state.WebSetting?.data);

  const [showBankDetails, setShowBankDetails] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [transactionId, setTransactionId] = useState(null);
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [selectedPaymentType, setSelectedPaymentType] = useState(null); // 'online' or 'offline'

  // Dynamic GST & Statutory Invoicing State
  const [billingConfig, setBillingConfig] = useState(null);
  const { states: billingStates, loading: statesLoading, error: statesError } = useStatesList("locations", isOpen);
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState({ text: "", type: "" });
  const [isVerifyingCoupon, setIsVerifyingCoupon] = useState(false);
  const [buyerState, setBuyerState] = useState(webSettings?.state || "");
  const [isB2B, setIsB2B] = useState(false);
  const [buyerGstin, setBuyerGstin] = useState("");
  const [gstinError, setGstinError] = useState("");

  // Fetch dynamic billing & GST configuration from backend when modal opens
  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    getBillingConfigApi()
      .then((res) => {
        if (isMounted && res?.data) {
          setBillingConfig(res.data);
          if (res.data?.seller_state) {
            setBuyerState(res.data.seller_state);
          }
        }
      })
      .catch((err) => {
        // Fall back gracefully to webSettings or pre-GST defaults (0% tax)
        console.warn("Using default billing configuration:", err?.message);
      });
    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  // Dynamic GST Determination:
  // Pre-GST mode: gst_registered is false, 0, or missing (0% tax, statutory Bill of Supply)
  // Post-GST mode: gst_registered is explicitly true/1
  const isGstRegistered = Boolean(
    billingConfig?.gst_registered ?? (
      webSettings?.gst_registered === true ||
      webSettings?.gst_registered === "1" ||
      webSettings?.gst_enabled === "1" ||
      webSettings?.gst_enabled === true
    )
  );

  const gstRate = isGstRegistered ? Number(billingConfig?.tax_rate ?? 0) : 0;
  const basePrice = Number(priceData?.price || 0);
  const taxableAmount = Math.max(0, basePrice - couponDiscount);
  const sellerState = billingConfig?.seller_state || webSettings?.state || "";
  const isInterstate =
    isGstRegistered &&
    Boolean(buyerState.trim()) &&
    Boolean(sellerState.trim()) &&
    buyerState.toLowerCase().trim() !== sellerState.toLowerCase().trim();

  const cgst = isGstRegistered && !isInterstate ? (taxableAmount * (gstRate / 2)) / 100 : 0;
  const sgst = isGstRegistered && !isInterstate ? (taxableAmount * (gstRate / 2)) / 100 : 0;
  const igst = isGstRegistered && isInterstate ? (taxableAmount * gstRate) / 100 : 0;
  const totalTax = cgst + sgst + igst;
  const totalPayable = taxableAmount + totalTax;
  const sacCode = billingConfig?.sac_code || "";

  // Auto-show bank details if only bank transfer is active
  useEffect(() => {
    if (isOpen && bankTransferActive && !hasOnlinePayment) {
      setShowBankDetails(true);
      setSelectedPaymentMethod("bank");
      setSelectedPaymentType("offline");
    }
  }, [isOpen, bankTransferActive, hasOnlinePayment]);

  // Reset states when modal closes
  useEffect(() => {
    if (!isOpen) {
      setShowBankDetails(false);
      setError(null);
      setTransactionId(null);
      setFile(null);
      setFileError("");
      setSelectedPaymentMethod(null);
      setSelectedPaymentType(null);
      setCouponCode("");
      setCouponDiscount(0);
      setCouponMsg({ text: "", type: "" });
      setBuyerGstin("");
      setGstinError("");
      setIsB2B(false);
    }
  }, [isOpen]);

  const onClosePaymentSelectionModal = () => {
    setShowBankDetails(false);
    setError(null);
    setTransactionId(null);
    setFile(null);
    setFileError("");
    setSelectedPaymentMethod(null);
    setSelectedPaymentType(null);
    setCouponCode("");
    setCouponDiscount(0);
    setCouponMsg({ text: "", type: "" });
    setBuyerGstin("");
    setGstinError("");
    setIsB2B(false);
    if (onDismiss) {
      onDismiss();
      return;
    }
    onClose();
  };

  const validateGstin = (value) => {
    const regex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!value) {
      setGstinError("");
      return true;
    }
    if (!regex.test(value.toUpperCase())) {
      setGstinError("Invalid Indian GSTIN format (e.g. 24AABCS1429B1Z2)");
      return false;
    }
    setGstinError("");
    return true;
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setIsVerifyingCoupon(true);
    setCouponMsg({ text: "", type: "" });

    try {
      const res = await applyBillingCouponApi({
        code: couponCode.trim(),
        amount: basePrice,
      });

      if (res?.is_valid) {
        const discount = Number(res.discount_amount || 0);
        setCouponDiscount(discount);
        setCouponMsg({
          text: `Coupon '${couponCode.toUpperCase()}' applied! Saved ${CurrencySymbol || "₹"}${discount.toFixed(2)}`,
          type: "success",
        });
      } else {
        setCouponDiscount(0);
        setCouponMsg({
          text: res?.message || t("invalidCoupon") || "Invalid coupon code.",
          type: "error",
        });
      }
    } catch (err) {
      setCouponDiscount(0);
      setCouponMsg({
        text: err?.response?.data?.message || err?.message || "Failed to validate coupon.",
        type: "error",
      });
    } finally {
      setIsVerifyingCoupon(false);
    }
  };

  const handlePaymentSelection = (method, type) => {
    setSelectedPaymentMethod(method);
    setSelectedPaymentType(type);
    setError(null);
  };

  const handleContinue = () => {
    if (!selectedPaymentMethod) {
      toast.error(t("selectPaymentMethod") || "Please select a payment method");
      return;
    }

    if (isGstRegistered && isB2B && buyerGstin && !validateGstin(buyerGstin)) {
      toast.error("Please enter a valid GSTIN format or uncheck B2B input tax credit.");
      return;
    }

    const billingMetadata = {
      buyer_state: buyerState,
      buyer_gstin: isGstRegistered && isB2B && buyerGstin ? buyerGstin.toUpperCase().trim() : null,
      coupon_code: couponDiscount > 0 ? couponCode.trim() : null,
      total_payable: totalPayable,
      base_amount: basePrice,
      tax_amount: totalTax,
      document_type: isGstRegistered ? "TAX_INVOICE" : "BILL_OF_SUPPLY",
    };

    if (selectedPaymentType === "offline" && selectedPaymentMethod === "bank") {
      setShowBankDetails(true);
    } else if (selectedPaymentType === "online") {
      onOnlinePayment(selectedPaymentMethod, billingMetadata);
    }
  };

  const handleBack = () => {
    setShowBankDetails(false);
    setError(null);
  };

  // Validate file upload
  const validateFile = (file) => {
    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "application/pdf",
      "image/webp"
    ];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!validTypes.includes(file.type)) {
      setFileError(
        t("invalidFileType") ||
        "Invalid file type. Please upload JPG, PNG, or PDF.",
      );
      return false;
    }

    if (file.size > maxSize) {
      setFileError(
        t("fileSizeTooLarge") ||
        "File size exceeds 5MB. Please upload a smaller file.",
      );
      return false;
    }

    setFileError("");
    return true;
  };

  // Initiate bank transfer and get transaction ID
  const handleInitiateBankTransfer = async () => {
    setIsUploading(true);
    setError(null);

    try {
      // First, initiate the bank transfer to get transaction ID
      const initiateRes = await initiateBankTransferApi({
        package_id: payAsYouGoId ? "" : packageId,
        pay_as_you_go_id: payAsYouGoId || "",
        file: file,
        buyer_state: buyerState,
        buyer_gstin: isGstRegistered && isB2B && buyerGstin ? buyerGstin.toUpperCase().trim() : null,
        coupon_code: couponDiscount > 0 ? couponCode.trim() : null,
      });

      if (!initiateRes?.error) {
        setIsUploading(false);
        toast.success(t("receiptUploadedSuccessfully"));
        setShowBankDetails(false);
        setError(null);
        setTransactionId(null);
        setFile(null);
        setFileError("");
        setSelectedPaymentMethod(null);
        setSelectedPaymentType(null);
        onClose();
        push(`/${router?.asPath?.includes("/user/") ? "user/transaction-history" : "agent/transaction-history"}`);
      } else {
        setIsUploading(false);
        const errorMessage =
          initiateRes?.message || t("bankTransferInitiationFailed");
        toast.error(errorMessage);
        setError(errorMessage);
      }
    } catch (error) {
      console.error("Bank transfer initiation error:", error);
      setIsUploading(false);
      const errorMessage = error?.message || t("receiptUploadFailed");
      toast.error(errorMessage);
      setError(errorMessage);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success(t("copiedToClipboard"));
  };

  // Dropzone configuration
  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      accept: {
        "image/jpeg": [".jpg", ".jpeg"],
        "image/png": [".png"],
        "application/pdf": [".pdf"],
        "image/webp": [".webp"]
      },
      maxSize: 5 * 1024 * 1024, // 5MB
      maxFiles: 1,
      onDrop: (acceptedFiles, rejectedFiles) => {
        if (rejectedFiles.length > 0) {
          if (rejectedFiles[0].errors[0].code === "file-too-large") {
            setFileError(t("fileSizeTooLarge"));
          } else if (rejectedFiles[0].errors[0].code === "file-invalid-type") {
            setFileError(t("invalidFileType"));
          } else {
            setFileError(t("invalidFileType"));
          }
          return;
        }

        if (acceptedFiles.length > 0) {
          const selectedFile = acceptedFiles[0];
          if (validateFile(selectedFile)) {
            setFile(selectedFile);
          }
        }
      },
    });

  // Payment method options configuration
  const onlinePaymentMethods = [
    {
      id: "razorpay",
      name: "Razorpay",
      icon: razorpayIcon,
      available: razorpayActive,
    },
    {
      id: "paypal",
      name: "PayPal",
      icon: paypalIcon,
      available: payPalActive,
    },
    {
      id: "stripe",
      name: "Stripe",
      icon: stripeIcon,
      available: stripeActive,
    },
    {
      id: "paystack",
      name: "Paystack",
      icon: paystackIcon,
      available: payStackActive,
    },
    {
      id: "flutterwave",
      name: "Flutterwave",
      icon: flutterwaveIcon,
      available: flutterwaveActive,
    },
    {
      id: "cashfree",
      name: "Cashfree",
      icon: cashfreeIcon,
      available: cashFreeActive,
    },
    {
      id: "phonepe",
      name: "PhonePe",
      icon: phonepeIcon,
      available: phonepeActive,
    },
    {
      id: "midtrans",
      name: "Midtrans",
      icon: midtransIcon,
      available: midtransActive,
    },
    {
      id: "easebuzz",
      name: "Easebuzz",
      icon: null,
      available: easebuzzActive,
    },
    {
      id: "instamojo",
      name: "Instamojo",
      icon: null,
      available: instamojoActive,
    },
    {
      id: "juspay",
      name: "Juspay",
      icon: null,
      available: juspayActive,
    },
    {
      id: "payglocal",
      name: "Payglocal",
      icon: null,
      available: payglocalActive,
    }
  ];

  const offlinePaymentMethods = [
    {
      id: "bank",
      name: t("bankTransfer") || "Bank Transfer",
      icon: <FaUniversity className="h-8 w-8" />,
      available: bankTransferActive,
    }
  ];

  // Plugin gateways are only known from the API; PayU always uses the bundled icon whatever slug or logo the API sends, any other plugin falls back to its API logo
  const pluginPaymentMethods = pluginGateways.map((gateway) => ({
    id: gateway.slug,
    name: gateway.name,
    logo: gateway.logo,
    icon: gateway.slug?.startsWith("payu") ? payuIcon : null,
  }));

  // Filter available payment methods
  const availableOnlinePayments = [
    ...onlinePaymentMethods.filter((method) => method.available),
    ...pluginPaymentMethods,
  ];

  const availableOfflinePayments = offlinePaymentMethods.filter(
    (method) => method.available,
  );

  // Render upload section
  const renderUploadSection = () => {
    if (!showBankDetails) return null;

    return (
      <div className="space-y-4">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">
            {t("uploadPaymentReceipt")}
          </h3>

          {!file ? (
            <div
              {...getRootProps()}
              className={cn(
                "cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all duration-300",
                "hover:primaryBorderColor hover:primaryBgLight border-border bg-muted/40",
                isDragActive && "primaryBorderColor primaryBgLight",
                fileError && "border-destructive bg-destructive/10",
              )}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center space-y-3">
                <div className="rounded-full bg-muted p-3">
                  <FaCloudUploadAlt className="h-8 w-8 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <p className="text-base text-foreground">
                    {t("dragDropUpload") || "Drag & drop here or"}{" "}
                    <span className="font-semibold underline">
                      {t("clickToChoose") || "click to choose a file."}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 p-4">
              <div className="flex items-center gap-3">
                <FaFileAlt className="primaryColor h-6 w-6 shrink-0" />
                <span className="max-w-[150px] truncate text-sm font-medium text-foreground md:max-w-[300px]">
                  {file.name}
                </span>
              </div>
              <button
                className="rounded-lg p-1 text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => setFile(null)}
                aria-label="Remove file"
              >
                <FaTimes className="h-5 w-5" />
              </button>
            </div>
          )}

          {fileError && <p className="text-sm text-destructive">{fileError}</p>}
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClosePaymentSelectionModal}>
      <DialogContent className="mx-auto flex max-h-[85vh] max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-card [&>button]:hidden">
        {!showBankDetails ? (
          // Payment Method Selection View
          <div className="relative flex size-full max-h-[85vh] flex-col overflow-hidden rounded-2xl bg-card">
            {/* Header */}
            <div className="relative z-10 flex w-full shrink-0 items-center gap-4 rounded-t-2xl border-b border-border bg-card px-6 py-4">
              <div className="relative flex min-w-px flex-1 flex-col items-start justify-center">
                <div className="relative flex shrink-0 items-center justify-center">
                  <div className="relative flex shrink-0 flex-col justify-center whitespace-nowrap text-base font-bold text-foreground">
                    <p className="">{t("completePayment")}</p>
                  </div>
                </div>
              </div>
              <button
                onClick={onClosePaymentSelectionModal}
                className="relative flex shrink-0 cursor-pointer items-center justify-center rounded-xl bg-muted p-1.5 text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={t("close") || "Close"}
              >
                <FaTimes className="size-[18px]" />
              </button>
            </div>

            {/* Scrollable Content Body */}
            <div className="scrollbar-thin relative w-full flex-1 space-y-6 overflow-y-auto p-6">
              {/* Dynamic Order & Invoicing Summary */}
              {priceData && (
                <div className="relative flex w-full shrink-0 flex-col items-start overflow-hidden rounded-2xl border border-border bg-muted/40">
                  <div className="relative flex w-full shrink-0 flex-col items-start justify-center gap-3.5 p-4">
                    {/* Plan Title & Duration */}
                    <div className="relative flex w-full shrink-0 flex-col justify-between gap-1 sm:flex-row sm:items-center">
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          {t("subscriptionPlan") || "Selected Plan"}
                        </span>
                        <h4 className="text-base font-bold text-foreground sm:text-lg">
                          {priceData?.translated_name || priceData?.name}
                        </h4>
                      </div>
                      {priceData?.duration > 0 && (
                        <span className="self-start rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary sm:self-center">
                          {Math.ceil(priceData.duration / 24)} {t("days") || "Days"}
                        </span>
                      )}
                    </div>

                    {/* Invoicing Mode Badge (Pre-GST Bill of Supply vs Post-GST Tax Invoice) */}
                    <div className="w-full">
                      {!isGstRegistered ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-2.5 text-xs">
                          <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-400">
                            <FaShieldAlt className="text-sm text-emerald-600 dark:text-emerald-400" />
                            <span>Bill of Supply / Instant Receipt</span>
                            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                              0% GST
                            </span>
                          </div>
                          <span className="font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                            SAC: {sacCode}
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-2.5 text-xs">
                          <div className="flex items-center gap-1.5 font-bold text-indigo-700 dark:text-indigo-400">
                            <FaCheckCircle className="text-sm text-indigo-600 dark:text-indigo-400" />
                            <span>GST Tax Invoice</span>
                            <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
                              {gstRate}% GST
                            </span>
                          </div>
                          <span className="font-mono text-[11px] font-medium text-indigo-700 dark:text-indigo-400">
                            SAC: {sacCode}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Coupon Promo Code Input */}
                    <div className="w-full rounded-xl border border-border bg-card p-2.5 shadow-soft-xs">
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type="text"
                            placeholder="Have a promo code? (e.g. FESTIVE20)"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                            className="w-full rounded-xl border border-input bg-background px-3 py-1.5 text-xs font-medium uppercase text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={isVerifyingCoupon || !couponCode.trim()}
                          className="primaryBg rounded-xl px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {isVerifyingCoupon ? "..." : "Apply"}
                        </button>
                      </div>
                      {couponMsg.text && (
                        <p className={`mt-1.5 text-[11px] font-medium ${couponMsg.type === "success" ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}`}>
                          {couponMsg.text}
                        </p>
                      )}
                    </div>

                    {/* State & B2B GSTIN Section */}
                    {isGstRegistered ? (
                      <div className="grid w-full grid-cols-1 gap-2.5 rounded-xl border border-border bg-card p-2.5 sm:grid-cols-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-foreground">Billing State</label>
                          <select
                            value={buyerState}
                            onChange={(e) => setBuyerState(e.target.value)}
                            disabled={statesLoading}
                            className="mt-1 w-full rounded-xl border border-input bg-background p-1.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                          >
                            <option value="">
                              {statesLoading ? "Loading states..." : "Select billing state"}
                            </option>
                            {billingStates.map((st) => (
                              <option key={st.id || st.name} value={st.name}>
                                {st.name}
                              </option>
                            ))}
                          </select>
                          {statesError && (
                            <p className="mt-1 text-[11px] text-destructive">{statesError}</p>
                          )}
                          {!statesLoading && !statesError && billingStates.length === 0 && (
                            <p className="mt-1 text-[11px] text-muted-foreground">No states available.</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-foreground">B2B Input Tax Credit</label>
                          <div className="mt-2 flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              id="modalB2bToggle"
                              checked={isB2B}
                              onChange={(e) => setIsB2B(e.target.checked)}
                              className="h-3.5 w-3.5 rounded accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                            <label htmlFor="modalB2bToggle" className="cursor-pointer text-xs text-muted-foreground">
                              Claim B2B GST Credit
                            </label>
                          </div>
                        </div>
                        {isB2B && (
                          <div className="col-span-full">
                            <input
                              type="text"
                              placeholder="Buyer GSTIN (e.g. 24AABCS1429B1Z2)"
                              value={buyerGstin}
                              onChange={(e) => {
                                setBuyerGstin(e.target.value.toUpperCase());
                                validateGstin(e.target.value);
                              }}
                              className="w-full rounded-xl border border-input bg-background p-1.5 font-mono text-xs uppercase text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                            {gstinError && <p className="mt-1 text-[11px] text-destructive">{gstinError}</p>}
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Statutory Pre-GST Exemption Disclaimer */
                      <div className="w-full rounded-xl border border-amber-500/25 bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-300">
                        <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300">
                          <span>ℹ️</span>
                          <span>B2B Input Tax Credit Not Applicable</span>
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-amber-700 dark:text-amber-400">
                          Supplier is unregistered under GST (threshold exemption). A statutory Bill of Supply / Instant Receipt is issued with 0% tax.
                        </p>
                      </div>
                    )}

                    {/* Price Breakdown Details */}
                    <div className="w-full space-y-1.5 rounded-xl border border-border bg-card p-3 text-xs">
                      <div className="flex justify-between text-muted-foreground">
                        <span>Base Plan Fee</span>
                        <span>{CurrencySymbol || "₹"}{basePrice.toFixed(2)}</span>
                      </div>

                      {couponDiscount > 0 && (
                        <div className="flex justify-between font-medium text-emerald-600 dark:text-emerald-400">
                          <span>Promo Discount</span>
                          <span>-{CurrencySymbol || "₹"}{couponDiscount.toFixed(2)}</span>
                        </div>
                      )}

                      {isGstRegistered ? (
                        <>
                          <div className="flex justify-between border-t border-border pt-1 font-medium text-foreground">
                            <span>Taxable Value</span>
                            <span>{CurrencySymbol || "₹"}{taxableAmount.toFixed(2)}</span>
                          </div>
                          {!isInterstate ? (
                            <>
                              <div className="flex justify-between text-[11px] text-muted-foreground">
                                <span>CGST ({gstRate / 2}%)</span>
                                <span>{CurrencySymbol || "₹"}{cgst.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between text-[11px] text-muted-foreground">
                                <span>SGST ({gstRate / 2}%)</span>
                                <span>{CurrencySymbol || "₹"}{sgst.toFixed(2)}</span>
                              </div>
                            </>
                          ) : (
                            <div className="flex justify-between text-[11px] text-muted-foreground">
                              <span>IGST ({gstRate}%)</span>
                              <span>{CurrencySymbol || "₹"}{igst.toFixed(2)}</span>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="flex justify-between border-t border-border pt-1 text-muted-foreground">
                          <span>GST (0% - Bill of Supply)</span>
                          <span className="font-medium text-emerald-600 dark:text-emerald-400">{CurrencySymbol || "₹"}0.00</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between border-t border-dashed border-border pt-2 text-sm font-bold text-foreground">
                        <span>{t("totalAmount") || "Total Payable"}</span>
                        <span className="primaryColor text-lg">
                          {CurrencySymbol || "₹"}{totalPayable.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Methods */}
              <div className="relative flex w-full shrink-0 flex-col items-start">
                <div className="relative flex w-full shrink-0 flex-col items-start gap-3">
                  <p className="relative mb-1 text-base font-bold text-foreground">
                    {t("choosePaymentMethod")}
                  </p>

                  {availableOfflinePayments.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => handlePaymentSelection(method.id, "offline")}
                      className={cn(
                        "relative flex w-full shrink-0 cursor-pointer items-center gap-4 rounded-xl border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        selectedPaymentMethod === method.id && selectedPaymentType === "offline"
                          ? "primaryBorderColor primaryBgLight08"
                          : "border-border bg-card hover:bg-muted/40"
                      )}
                    >
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center text-foreground [&>svg]:size-6">
                        {method.icon}
                      </div>
                      <div className="relative flex min-w-px flex-1 items-center">
                        <p className="relative shrink-0 whitespace-nowrap text-start text-base font-medium text-foreground">
                          {method.name}
                        </p>
                      </div>

                      {/* Radio selection indicator */}
                      <div className={cn(
                        "relative flex size-5 shrink-0 items-center rounded-full border p-1 transition-colors",
                        selectedPaymentMethod === method.id && selectedPaymentType === "offline" ? "primaryBorderColor" : "border-border"
                      )}>
                        {selectedPaymentMethod === method.id && selectedPaymentType === "offline" && (
                          <div className="primaryBg -m-0.5 box-content size-full rounded-full border-2 border-card"></div>
                        )}
                      </div>
                    </button>
                  ))}

                  {availableOnlinePayments.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => handlePaymentSelection(method.id, "online")}
                      className={cn(
                        "relative flex w-full shrink-0 cursor-pointer items-center gap-4 rounded-xl border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        selectedPaymentMethod === method.id && selectedPaymentType === "online"
                          ? "primaryBorderColor primaryBgLight08"
                          : "border-border bg-card hover:bg-muted/40"
                      )}
                    >
                      <div className="relative flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden">
                        {method.icon ? (
                          <Image
                            src={method.icon}
                            alt={method.name}
                            fill
                            className="object-contain"
                          />
                        ) : method.logo ? (
                          // A plugin's logo host is unknown at build time, so it bypasses the image optimizer's allow-list
                          <ImageWithPlaceholder src={method.logo} alt={method.name} fill unoptimized className="object-contain" />
                        ) : (
                          <FaCreditCard className="size-6 text-foreground" aria-hidden="true" />
                        )}
                      </div>
                      <div className="relative flex min-w-px flex-1 items-center">
                        <p className="relative shrink-0 whitespace-nowrap text-start text-base font-medium text-foreground">
                          {method.name}
                        </p>
                      </div>

                      {/* Radio selection indicator */}
                      <div className={cn(
                        "relative flex size-5 shrink-0 items-center rounded-full border p-1 transition-colors",
                        selectedPaymentMethod === method.id && selectedPaymentType === "online" ? "primaryBorderColor" : "border-border"
                      )}>
                        {selectedPaymentMethod === method.id && selectedPaymentType === "online" && (
                          <div className="primaryBg -m-0.5 box-content size-full rounded-full border-2 border-card"></div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Sticky Bottom Action Button / Footer */}
            <div className="z-10 w-full shrink-0 border-t border-border bg-card p-4 md:px-6 md:py-4">
              <button
                onClick={handleContinue}
                disabled={!selectedPaymentMethod || (isGstRegistered && isB2B && !!gstinError)}
                className="primaryBg relative flex w-full min-w-px shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl px-4 py-3 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-center justify-center gap-2">
                  <p className="relative shrink-0 whitespace-nowrap text-center text-base font-bold text-white md:text-lg">
                    {t("completePayment") || "Complete Payment"} - {CurrencySymbol || "₹"}{totalPayable.toFixed(2)}
                  </p>
                </div>
                <span className="text-[10px] font-normal text-white/80">
                  {isGstRegistered ? "Includes GST Tax Invoice" : "Statutory Bill of Supply / Instant Receipt (0% GST)"}
                </span>
              </button>
            </div>
          </div>
        ) : (
          // Bank Transfer Details View
          <div className="relative flex size-full max-h-[85vh] flex-col overflow-hidden rounded-2xl bg-card">
            <DialogHeader className="shrink-0 space-y-2 border-b border-border px-6 py-4">
              <div className="flex items-center gap-3">
                {hasOnlinePayment && (
                  <button
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted p-1 text-foreground transition-colors hover:cursor-pointer hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={handleBack}
                    aria-label="Go back"
                  >
                    <FaArrowLeft className="h-4 w-4 rtl:rotate-180" />
                  </button>
                )}
                <DialogTitle className="text-xl font-semibold text-foreground">
                  {t("bankTransferDetails")}
                </DialogTitle>
              </div>
            </DialogHeader>

            {/* Scrollable Bank Details Body */}
            <div className="scrollbar-thin flex-1 space-y-6 overflow-y-auto p-6">
              {/* Bank Details Fields */}
              <div className="space-y-4">
                {bankDetails &&
                  bankDetails.map((detail, index) => (
                    <div key={index} className="space-y-2">
                      <label className="block text-sm font-medium text-foreground">
                        {detail.translated_title || detail.title}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={detail.value}
                          readOnly
                          className="w-full rounded-xl border border-input bg-muted/40 p-3 pe-10 font-mono text-sm text-foreground"
                        />
                        <button
                          onClick={() => copyToClipboard(detail.value)}
                          className="absolute end-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          aria-label="Copy to clipboard"
                        >
                          <FaCopy className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Upload Section */}
              {renderUploadSection()}

              {/* Info Note */}
              <div className="flex items-start gap-3 rounded-xl border border-blue-500/25 bg-blue-500/10 p-4 text-blue-700 dark:text-blue-400">
                <FaInfoCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <p className="text-sm">{t("bankTransferNote")}</p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="rounded-xl border border-destructive/25 bg-destructive/10 p-3 text-center text-sm text-destructive">
                  {error}
                </div>
              )}
            </div>

            {/* Action Button - Sticky footer when file is uploaded */}
            {file && (
              <div className="w-full shrink-0 border-t border-border bg-card p-4 md:px-6 md:py-4">
                <Button
                  className="primaryBg w-full rounded-xl py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={handleInitiateBankTransfer}
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                      <span>{t("uploadingReceipt")}</span>
                    </div>
                  ) : (
                    t("confirmPayment")
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PaymentSelectionModal;
