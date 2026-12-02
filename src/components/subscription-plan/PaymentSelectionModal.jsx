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
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState({ text: "", type: "" });
  const [isVerifyingCoupon, setIsVerifyingCoupon] = useState(false);
  const [buyerState, setBuyerState] = useState("Gujarat");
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

  const gstRate = isGstRegistered ? Number(billingConfig?.tax_rate || 18) : 0;
  const basePrice = Number(priceData?.price || 0);
  const taxableAmount = Math.max(0, basePrice - couponDiscount);
  const sellerState = billingConfig?.seller_state || "Gujarat";
  const isInterstate = isGstRegistered && buyerState.toLowerCase().trim() !== sellerState.toLowerCase().trim();

  const cgst = isGstRegistered && !isInterstate ? (taxableAmount * (gstRate / 2)) / 100 : 0;
  const sgst = isGstRegistered && !isInterstate ? (taxableAmount * (gstRate / 2)) / 100 : 0;
  const igst = isGstRegistered && isInterstate ? (taxableAmount * gstRate) / 100 : 0;
  const totalTax = cgst + sgst + igst;
  const totalPayable = taxableAmount + totalTax;
  const sacCode = billingConfig?.sac_code || "997222";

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
          <h3 className="text-lg font-semibold text-gray-800">
            {t("uploadPaymentReceipt")}
          </h3>

          {!file ? (
            <div
              {...getRootProps()}
              className={cn(
                "cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition-all duration-300",
                "hover:primaryBorderColor hover:primaryBgLight border-gray-300 bg-gray-50",
                isDragActive && "primaryBorderColor bg-teal-50",
                fileError && "border-red-500 bg-red-50",
              )}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center space-y-3">
                <div className="rounded-full bg-gray-100 p-3">
                  <FaCloudUploadAlt className="h-8 w-8 text-gray-500" />
                </div>
                <div className="space-y-1">
                  <p className="text-base text-gray-700">
                    {t("dragDropUpload") || "Drag & drop here or"}{" "}
                    <span className="font-semibold underline">
                      {t("clickToChoose") || "click to choose a file."}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-center space-x-3">
                <FaFileAlt className="primaryColor h-6 w-6" />
                <span className="max-w-[150px] truncate text-sm font-medium text-gray-800 md:max-w-[300px]">
                  {file.name}
                </span>
              </div>
              <button
                className="text-red-500 transition-colors hover:text-red-700"
                onClick={() => setFile(null)}
                aria-label="Remove file"
              >
                <FaTimes className="h-5 w-5" />
              </button>
            </div>
          )}

          {fileError && <p className="text-sm text-red-600">{fileError}</p>}
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClosePaymentSelectionModal}>
      <DialogContent className="mx-auto max-w-2xl rounded-2xl bg-white p-0 shadow-lg [&>button]:hidden max-h-[85vh] overflow-hidden flex flex-col">
        {!showBankDetails ? (
          // Payment Method Selection View
          <div className="flex flex-col bg-white overflow-hidden relative rounded-2xl size-full max-h-[85vh]">
            {/* Header */}
            <div className="newBorderColor border-b border-solid flex gap-4 items-center px-6 py-4 relative rounded-t-2xl shrink-0 w-full bg-white z-10">
              <div className="flex flex-1 flex-col items-start justify-center relative min-w-px">
                <div className="flex items-center justify-center relative shrink-0">
                  <div className="flex flex-col font-bold justify-center relative shrink-0 brandColor text-base whitespace-nowrap">
                    <p className="">{t("completePayment")}</p>
                  </div>
                </div>
              </div>
              <button onClick={onClosePaymentSelectionModal} className="bg-[rgba(24,24,24,0.12)] cursor-pointer flex items-center justify-center p-1 relative rounded-lg shrink-0 hover:bg-black/20 transition-colors">
                <FaTimes className="brandColor size-[18px]" />
              </button>
            </div>

            {/* Scrollable Content Body */}
            <div className="flex-1 overflow-y-auto p-6 relative w-full space-y-6 scrollbar-thin">
              {/* Dynamic Order & Invoicing Summary */}
              {priceData && (
                <div className="primaryBackgroundBg newBorder border-solid flex flex-col items-start relative rounded-xl shrink-0 w-full overflow-hidden">
                  <div className="flex flex-col items-start justify-center p-4 relative shrink-0 w-full gap-3.5">
                    {/* Plan Title & Duration */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between relative shrink-0 w-full gap-1">
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          {t("subscriptionPlan") || "Selected Plan"}
                        </span>
                        <h4 className="font-bold brandColor text-base sm:text-lg">
                          {priceData?.translated_name || priceData?.name}
                        </h4>
                      </div>
                      {priceData?.duration > 0 && (
                        <span className="self-start sm:self-center text-xs font-medium px-2.5 py-1 rounded-full bg-blue-100/70 text-blue-800">
                          {Math.ceil(priceData.duration / 24)} {t("days") || "Days"}
                        </span>
                      )}
                    </div>

                    {/* Invoicing Mode Badge (Pre-GST Bill of Supply vs Post-GST Tax Invoice) */}
                    <div className="w-full">
                      {!isGstRegistered ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-emerald-50 border border-emerald-200/90 p-2.5 text-xs">
                          <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                            <FaShieldAlt className="text-emerald-600 text-sm" />
                            <span>Bill of Supply / Instant Receipt</span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              0% GST
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-emerald-700 font-medium">
                            SAC: {sacCode}
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-indigo-50 border border-indigo-200/90 p-2.5 text-xs">
                          <div className="flex items-center gap-1.5 font-bold text-indigo-800">
                            <FaCheckCircle className="text-indigo-600 text-sm" />
                            <span>GST Tax Invoice</span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                              {gstRate}% GST
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-indigo-700 font-medium">
                            SAC: {sacCode}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Coupon Promo Code Input */}
                    <div className="w-full bg-white rounded-lg p-2.5 border border-gray-200/80 shadow-xs">
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type="text"
                            placeholder="Have a promo code? (e.g. FESTIVE20)"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                            className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs uppercase font-medium focus:border-indigo-500 focus:outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={isVerifyingCoupon || !couponCode.trim()}
                          className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                        >
                          {isVerifyingCoupon ? "..." : "Apply"}
                        </button>
                      </div>
                      {couponMsg.text && (
                        <p className={`mt-1.5 text-[11px] font-medium ${couponMsg.type === "success" ? "text-green-600" : "text-red-500"}`}>
                          {couponMsg.text}
                        </p>
                      )}
                    </div>

                    {/* State & B2B GSTIN Section */}
                    {isGstRegistered ? (
                      <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-white rounded-lg p-2.5 border border-gray-200/80">
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700">Billing State</label>
                          <select
                            value={buyerState}
                            onChange={(e) => setBuyerState(e.target.value)}
                            className="mt-1 w-full rounded-md border border-gray-300 p-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                          >
                            <option value="Gujarat">Gujarat (Intra-state: CGST+SGST)</option>
                            <option value="Maharashtra">Maharashtra (Inter-state: IGST)</option>
                            <option value="Karnataka">Karnataka (Inter-state: IGST)</option>
                            <option value="Delhi">Delhi (Inter-state: IGST)</option>
                            <option value="Haryana">Haryana (Inter-state: IGST)</option>
                            <option value="Uttar Pradesh">Uttar Pradesh (Inter-state: IGST)</option>
                            <option value="Rajasthan">Rajasthan (Inter-state: IGST)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700">B2B Input Tax Credit</label>
                          <div className="mt-2 flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              id="modalB2bToggle"
                              checked={isB2B}
                              onChange={(e) => setIsB2B(e.target.checked)}
                              className="h-3.5 w-3.5 rounded text-indigo-600"
                            />
                            <label htmlFor="modalB2bToggle" className="text-xs text-gray-600 cursor-pointer">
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
                              className="w-full rounded-md border border-gray-300 p-1.5 text-xs font-mono uppercase focus:border-indigo-500 focus:outline-none"
                            />
                            {gstinError && <p className="mt-1 text-[11px] text-red-500">{gstinError}</p>}
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Statutory Pre-GST Exemption Disclaimer */
                      <div className="w-full rounded-lg bg-amber-50/80 border border-amber-200/90 p-2.5 text-xs text-amber-900">
                        <div className="flex items-center gap-1.5 font-bold text-amber-800">
                          <span>ℹ️</span>
                          <span>B2B Input Tax Credit Not Applicable</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-amber-700 leading-relaxed">
                          Supplier is unregistered under GST (threshold exemption). A statutory Bill of Supply / Instant Receipt is issued with 0% tax.
                        </p>
                      </div>
                    )}

                    {/* Price Breakdown Details */}
                    <div className="w-full bg-white rounded-lg p-3 border border-gray-200/80 space-y-1.5 text-xs">
                      <div className="flex justify-between text-gray-600">
                        <span>Base Plan Fee</span>
                        <span>{CurrencySymbol || "₹"}{basePrice.toFixed(2)}</span>
                      </div>

                      {couponDiscount > 0 && (
                        <div className="flex justify-between text-green-600 font-medium">
                          <span>Promo Discount</span>
                          <span>-{CurrencySymbol || "₹"}{couponDiscount.toFixed(2)}</span>
                        </div>
                      )}

                      {isGstRegistered ? (
                        <>
                          <div className="flex justify-between text-gray-700 font-medium border-t border-gray-100 pt-1">
                            <span>Taxable Value</span>
                            <span>{CurrencySymbol || "₹"}{taxableAmount.toFixed(2)}</span>
                          </div>
                          {!isInterstate ? (
                            <>
                              <div className="flex justify-between text-gray-500 text-[11px]">
                                <span>CGST ({gstRate / 2}%)</span>
                                <span>{CurrencySymbol || "₹"}{cgst.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between text-gray-500 text-[11px]">
                                <span>SGST ({gstRate / 2}%)</span>
                                <span>{CurrencySymbol || "₹"}{sgst.toFixed(2)}</span>
                              </div>
                            </>
                          ) : (
                            <div className="flex justify-between text-gray-500 text-[11px]">
                              <span>IGST ({gstRate}%)</span>
                              <span>{CurrencySymbol || "₹"}{igst.toFixed(2)}</span>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="flex justify-between text-gray-500 border-t border-gray-100 pt-1">
                          <span>GST (0% - Bill of Supply)</span>
                          <span className="font-medium text-emerald-600">{CurrencySymbol || "₹"}0.00</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between border-t border-dashed border-gray-200 pt-2 text-sm font-bold brandColor">
                        <span>{t("totalAmount") || "Total Payable"}</span>
                        <span className="text-lg text-indigo-600">
                          {CurrencySymbol || "₹"}{totalPayable.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Methods */}
              <div className="flex flex-col items-start relative shrink-0 w-full">
                <div className="flex flex-col gap-3 items-start relative shrink-0 w-full">
                  <p className="font-bold relative brandColor text-base mb-1">
                    {t("choosePaymentMethod")}
                  </p>

                  {availableOfflinePayments.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => handlePaymentSelection(method.id, "offline")}
                      className={cn(
                        "border border-solid cursor-pointer flex gap-4 items-center p-4 relative rounded-lg shrink-0 w-full transition-colors",
                        selectedPaymentMethod === method.id && selectedPaymentType === "offline"
                          ? "primaryBorderColor"
                          : "newBorderColor"
                      )}
                    >
                      <div className="flex items-center justify-center shrink-0 w-6 h-6 [&>svg]:size-6 [&>svg]:brandColor">
                        {method.icon}
                      </div>
                      <div className="flex flex-1 items-center min-w-px relative">
                        <p className="font-medium relative shrink-0 brandColor text-base text-left whitespace-nowrap">
                          {method.name}
                        </p>
                      </div>

                      {/* Radio selection indicator */}
                      <div className={cn(
                        "border border-solid flex items-center p-1 relative rounded-2xl shrink-0 size-5 transition-colors",
                        selectedPaymentMethod === method.id && selectedPaymentType === "offline" ? "primaryBorderColor" : "brandBorder"
                      )}>
                        {selectedPaymentMethod === method.id && selectedPaymentType === "offline" && (
                          <div className="primaryBg rounded-full size-full border-2 border-white box-content -m-0.5"></div>
                        )}
                      </div>
                    </button>
                  ))}

                  {availableOnlinePayments.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => handlePaymentSelection(method.id, "online")}
                      className={cn(
                        "border border-solid cursor-pointer flex gap-4 items-center p-4 relative rounded-lg shrink-0 w-full transition-colors",
                        selectedPaymentMethod === method.id && selectedPaymentType === "online"
                          ? "primaryBorderColor"
                          : "newBorderColor"
                      )}
                    >
                      <div className="flex items-center justify-center shrink-0 w-6 h-6 relative overflow-hidden">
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
                          <FaCreditCard className="brandColor size-6" aria-hidden="true" />
                        )}
                      </div>
                      <div className="flex flex-1 items-center min-w-px relative">
                        <p className="font-medium relative shrink-0 brandColor text-base text-left whitespace-nowrap">
                          {method.name}
                        </p>
                      </div>

                      {/* Radio selection indicator */}
                      <div className={cn(
                        "border border-solid flex items-center p-1 relative rounded-2xl shrink-0 size-5 transition-colors",
                        selectedPaymentMethod === method.id && selectedPaymentType === "online" ? "primaryBorderColor" : "brandBorder"
                      )}>
                        {selectedPaymentMethod === method.id && selectedPaymentType === "online" && (
                          <div className="primaryBg rounded-full size-full border-2 border-white box-content -m-0.5"></div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Sticky Bottom Action Button / Footer */}
            <div className="p-4 md:px-6 md:py-4 bg-white border-t newBorderColor shrink-0 w-full z-10">
              <button
                onClick={handleContinue}
                disabled={!selectedPaymentMethod || (isGstRegistered && isB2B && !!gstinError)}
                className="primaryBg cursor-pointer flex flex-col items-center justify-center min-w-px px-4 py-3 relative rounded-lg shrink-0 w-full disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
              >
                <div className="flex items-center justify-center gap-2">
                  <p className="font-bold relative shrink-0 text-base md:text-lg text-center text-white whitespace-nowrap">
                    {t("completePayment") || "Complete Payment"} - {CurrencySymbol || "₹"}{totalPayable.toFixed(2)}
                  </p>
                </div>
                <span className="text-[10px] text-white/80 font-normal">
                  {isGstRegistered ? "Includes GST Tax Invoice" : "Statutory Bill of Supply / Instant Receipt (0% GST)"}
                </span>
              </button>
            </div>
          </div>
        ) : (
          // Bank Transfer Details View
          <div className="flex flex-col bg-white overflow-hidden relative rounded-2xl size-full max-h-[85vh]">
            <DialogHeader className="space-y-2 px-6 py-4 border-b newBorderColor shrink-0">
              <div className="flex items-center gap-3">
                {hasOnlinePayment && (
                  <button
                    className="primaryBackgroundBg flex h-8 w-8 items-center justify-center rounded-lg p-1 transition-colors hover:cursor-pointer"
                    onClick={handleBack}
                    aria-label="Go back"
                  >
                    <FaArrowLeft className="h-4 w-4 rtl:rotate-180" />
                  </button>
                )}
                <DialogTitle className="text-xl font-semibold text-gray-900">
                  {t("bankTransferDetails")}
                </DialogTitle>
              </div>
            </DialogHeader>

            {/* Scrollable Bank Details Body */}
            <div className="flex-1 space-y-6 overflow-y-auto p-6 scrollbar-thin">
              {/* Bank Details Fields */}
              <div className="space-y-4">
                {bankDetails &&
                  bankDetails.map((detail, index) => (
                    <div key={index} className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        {detail.translated_title || detail.title}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={detail.value}
                          readOnly
                          className="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-sm text-gray-800"
                        />
                        <button
                          onClick={() => copyToClipboard(detail.value)}
                          className={`absolute top-1/2 -translate-y-1/2 transform rounded p-1 transition-colors hover:bg-gray-200
                          ${isRtl ? "left-3 right-auto rotate-180" : "left-auto right-3"}
                          `}
                          aria-label="Copy to clipboard"
                        >
                          <FaCopy className="h-4 w-4 text-gray-600" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Upload Section */}
              {renderUploadSection()}

              {/* Info Note */}
              <div className="blueBgLight flex items-start gap-3 rounded-lg border p-4">
                <FaInfoCircle className="blueTextColor mt-0.5 h-5 w-5 flex-shrink-0" />
                <p className="blueTextColor text-sm">{t("bankTransferNote")}</p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-center text-sm text-red-600">
                  {error}
                </div>
              )}
            </div>

            {/* Action Button - Sticky footer when file is uploaded */}
            {file && (
              <div className="p-4 md:px-6 md:py-4 bg-white border-t newBorderColor shrink-0 w-full">
                <Button
                  className="primaryBg w-full rounded-lg py-3 font-medium text-white transition-colors hover:opacity-80 disabled:opacity-50"
                  onClick={handleInitiateBankTransfer}
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <div className="flex items-center justify-center space-x-2">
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
