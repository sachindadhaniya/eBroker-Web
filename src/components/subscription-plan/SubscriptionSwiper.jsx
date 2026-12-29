"use client";
import { useEffect, useRef, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselDots,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";
import { useRouter } from "next/router";
import Link from "next/link";
import { useTranslation } from "../context/TranslationContext";
import SubscriptionCard from "./SubscriptionCard";
import SubscriptionSkeletonCard from "./SubscriptionSkeletonCard";
import RequestCallbackCard from "../common/RequestCallbackCard";
import {
  assignFreePackageApi, getPackagesApi,
  getAgentPackagesApi,
} from "@/api/apiRoutes";
import { useSelector } from "react-redux";
import LoginModal from "../modal/LoginModal";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import PaymentHandlers from "./PaymentHandlers";
import PaymentSelectionModal from "./PaymentSelectionModal";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import NoDataFound from "../no-data-found/NoDataFound";
import SubscriptionBenefits from "./SubscriptionBenefits";
import {
  FaStore,
  FaBuilding,
  FaKey,
  FaBullhorn,
  FaAward,
  FaStar,
  FaGem,
  FaImages,
  FaArrowRight,
  FaUserTie,
  FaUser,
  FaBriefcase,
  FaTools,
  FaCrown,
  FaHome,
} from "react-icons/fa";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { packagesQueryDef, agentPackagesQueryDef, paymentSettingsQueryDef } from "@/lib/subscriptionQueries";
import { trackEvent } from "@/utils/analytics";

// Combines active + regular packages and sorts active-first, matching /subscription-plan's existing priority rules.
const sortSubscriptionPackages = (packageData, activePackages) => {
  const combined = [...(activePackages || []), ...(packageData || [])];
  return combined.sort((a, b) => {
    const getPriority = (pkg) => {
      if (pkg.is_active) return 3;
      if (pkg.package_status === "review") return 2;
      if (pkg.package_status === "rejected") return 1;
      return 0;
    };
    return getPriority(b) - getPriority(a);
  });
};

const SubscriptionSwiper = ({ isAgentSubscriptionSwiper = false, page = "", panelType = "" }) => {
  const t = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const lang = router?.query?.lang;
  const isRtl = useSSRSafeIsRTL();

  const packagesQuery = useQuery(
    page === "become-agent" ? agentPackagesQueryDef() : packagesQueryDef()
  );

  // Seeded via lazy initializers so SSR-prefetched data renders on first paint instead of the skeleton — same reasoning as PropertyList.jsx (src/components/pagescomponents/PropertyList.jsx:111-122).
  const [packagedata, setPackageData] = useState(() => {
    if (!packagesQuery.data) return [];
    if (page === "become-agent") return packagesQuery.data?.data || [];
    return sortSubscriptionPackages(packagesQuery.data?.data, packagesQuery.data?.active_packages);
  });
  const [allFeatures, setAllFeatures] = useState(() => packagesQuery.data?.all_features || []);
  const [payAsYouGoList, setPayAsYouGoList] = useState(() => packagesQuery.data?.pay_as_you_go || []);
  const [payAsYouGoCredits, setPayAsYouGoCredits] = useState(() => packagesQuery.data?.user_pay_as_you_go_credits || {});
  const [loading, setLoading] = useState(() => !packagesQuery.data);
  const [priceData, setPriceData] = useState("");
  const [selectedPayAsYouGo, setSelectedPayAsYouGo] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showPaymentSelection, setShowPaymentSelection] = useState(false);
  const [activePlanTab, setActivePlanTab] = useState(() => {
    const qTab = router?.query?.tab;
    if (panelType === "builder" || page === "become-builder" || page === "builder-packages" || qTab === "builder") return "builder";
    if (panelType === "agency" || page === "become-agency" || page === "agency-packages" || qTab === "agency") return "agency";
    if (panelType === "agent" || page === "become-agent" || page === "agent-packages" || qTab === "agent" || qTab === "dealer") return "agent";
    if (qTab === "buyer") return "buyer";
    if (qTab === "tenant") return "tenant";
    if (qTab === "commercial") return "commercial";
    if (qTab === "user" || qTab === "owner") return "user";
    if (router?.pathname?.includes('/agency')) return "agency";
    if (router?.pathname?.includes('/builder')) return "builder";
    if (router?.pathname?.includes('/agent')) return "agent";
    return "user";
  });
  const [ownerIntent, setOwnerIntent] = useState("ALL");
  const [selectedGroupTiers, setSelectedGroupTiers] = useState({});

  const user = useSelector((state) => state.User?.data);
  const webSettings = useSelector((state) => state.WebSetting?.data);
  const token = useSelector((state) => state.User?.jwtToken);
  const isUserLoggedIn = token ? true : false;

  // Auth-gated, deduped via react-query instead of a raw useEffect+fetch — previously this fired its own independent getPaymentSettingsApi() call keyed on isUserLoggedIn with no request-level dedup, so any re-render that toggled isUserLoggedIn more than once (e.g. during redux-persist rehydration) fired it again; fixed queryFn/queryKey let react-query collapse concurrent/rapid calls into one cached result.
  const paymentSettingsQuery = useQuery({
    ...paymentSettingsQueryDef(),
    enabled: isUserLoggedIn,
  });
  const paymentSettingsdata = paymentSettingsQuery.data?.data || [];

  // Web settings can differ by auth state (e.g. demo_mode/bank_details), so login/logout invalidates the shared "webSettings" react-query cache (instead of a duplicate raw getWebSetting() call) to refetch it once for every consumer. packagesQuery's response also carries active_packages (the logged-in user's subscription state) under a fixed queryKey with a 10-minute staleTime and refetchOnMount:false, so without this it showed the previous user's active package for up to 10 minutes after logout, or none for a newly logged-in user until it went stale — invalidating both possible keys ("become-agent" or default) covers whichever packagesQuery is actually using. Skipped on first mount since Layout/Header/packagesQuery's own initial fetch already loads fresh data; only real login/logout toggles should trigger a refetch here.
  const isFirstAuthCheck = useRef(true);
  useEffect(() => {
    if (isFirstAuthCheck.current) {
      isFirstAuthCheck.current = false;
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["webSettings"] });
    queryClient.invalidateQueries({ queryKey: ["subscriptionPackages"] });
    queryClient.invalidateQueries({ queryKey: ["agentPackages"] });
  }, [isUserLoggedIn, queryClient]);

  // Check if Stripe gateway is active
  const stripeActive = paymentSettingsdata.some(
    (item) => item.type === "stripe_gateway" && item.data === "1",
  );

  // Check if Razorpay gateway is active
  const razorpayActive = paymentSettingsdata.some(
    (item) => item.type === "razorpay_gateway" && item.data === "1",
  );

  // Check if PayStack gateway is active
  const payStackActive = paymentSettingsdata.some(
    (item) => item.type === "paystack_gateway" && item.data === "1",
  );

  // Check if PayPal gateway is active
  const payPalActive = paymentSettingsdata.some(
    (item) => item.type === "paypal_gateway" && item.data === "1",
  );

  // Check if Flutterwave gateway is active
  const FlutterwaveActive = paymentSettingsdata.some(
    (item) => item.type === "flutterwave_status" && item.data === "1",
  );

  // Check if Bank Transfer is active - you may need to adjust this based on your actual settings
  const bankTransferActive = paymentSettingsdata.some(
    (item) => item.type === "bank_transfer_status" && item.data === "1",
  );

  // Check if Cashfree gateway is active
  const cashFreeActive = paymentSettingsdata.some(
    (item) => item.type === "cashfree_gateway" && item.data === "1",
  );

  // Check if Midtrans gateway is active
  const midtransActive = paymentSettingsdata.some(
    (item) => item.type === "midtrans_gateway" && item.data === "1",
  );

  // Check if Phonepe gateway is active
  const phonepeActive = paymentSettingsdata.some(
    (item) => item.type === "phonepe_gateway" && item.data === "1",
  );

  // Check if Easebuzz gateway is active
  const easebuzzActive = paymentSettingsdata.some(
    (item) => item.type === "easebuzz_gateway" && item.data === "1",
  );

  // Check if Instamojo gateway is active
  const instamojoActive = paymentSettingsdata.some(
    (item) => item.type === "instamojo_gateway" && item.data === "1",
  );

  // Check if Juspay gateway is active
  const juspayActive = paymentSettingsdata.some(
    (item) => item.type === "juspay_gateway" && item.data === "1",
  );

  // Check if Payglocal gateway is active
  const payglocalActive = paymentSettingsdata.some(
    (item) => item.type === "payglocal_gateway" && item.data === "1",
  );

  // Sample bank details - you should fetch this from your backend or settings
  const bankDetails = webSettings?.bank_details;

  // Carousel options for responsive behavior
  const carouselOptions = {
    dragFree: true,
    loop: false,
    slidesToScroll: "auto",
    direction: isRtl ? "rtl" : "ltr",
  };

  // Resyncs local state whenever the packages query's data changes post-mount (a genuine client-side refetch, since page/queryKey is fixed per mount).
  useEffect(() => {
    fetchPackages(activePlanTab, ownerIntent);
  }, [isUserLoggedIn, lang, activePlanTab, ownerIntent, page]);

  useEffect(() => {
    if (packagesQuery.isError) setLoading(false);
  }, [packagesQuery.isError]);

  const fetchPackages = async (selectedTab = activePlanTab, selectedIntent = ownerIntent) => {
    try {
      setLoading(true);

      if (page === "become-agent") {
        const res = await getAgentPackagesApi({});
        if (!res.error) {
          setPackageData(res?.data || []);
          setAllFeatures(res?.all_features || []);
        } else {
          console.error("Error fetching agent packages:", res.message);
        }
      } else {
        const effectiveTab = panelType || selectedTab;
        const roleTarget =
          effectiveTab === "builder"
            ? "builder"
            : effectiveTab === "agency"
              ? "agency"
              : effectiveTab === "agent" || effectiveTab === "dealer"
                ? "agent"
                : effectiveTab === "buyer"
                  ? "buyer"
                  : effectiveTab === "tenant"
                    ? "tenant"
                    : effectiveTab === "commercial"
                      ? "commercial"
                      : "user";
        const queryParams = { user_type: roleTarget };
        if (roleTarget === "user" && selectedIntent && selectedIntent !== "ALL") {
          queryParams.intent = selectedIntent;
        }
        let res = await getPackagesApi(queryParams);
        let packageData = res?.data || [];
        let allFeatures = res?.all_features || [];
        let allActivePackages = res?.active_packages || [];

        // Only fallback if on user tab without an intent filter and no packages specifically returned
        if (roleTarget === "user" && (!selectedIntent || selectedIntent === "ALL") && packageData.length === 0 && allActivePackages.length === 0) {
          res = await getPackagesApi({ user_type: "user" });
          packageData = res?.data || [];
          allFeatures = res?.all_features || [];
          allActivePackages = res?.active_packages || [];
        }

        // Combine both lists (active packages + all packages)
        const combinedPackages = [...allActivePackages, ...packageData];

        // Sort to ensure active packages (is_active === 1) appear first
        const sortedPackages = combinedPackages.sort((a, b) => {
          const getPriority = (pkg) => {
            if (pkg.is_active) return 3;
            if (pkg.package_status === "review") return 2;
            if (pkg.package_status === "rejected") return 1;
            return 0;
          };
          return getPriority(b) - getPriority(a);
        });

        // Set final sorted data
        setPackageData(sortedPackages);
        setAllFeatures(allFeatures);
        setPayAsYouGoList(res?.pay_as_you_go || []);
        setPayAsYouGoCredits(res?.user_pay_as_you_go_credits || {});
      }

      setLoading(false);
    } catch (err) {
      console.error("Error fetching packages:", err);
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActivePlanTab(tab);
    fetchPackages(tab);
  };

  // Handle Payment Modal
  const subscribePayment = (e, data) => {
    e.preventDefault();

    if (!isUserLoggedIn) {
      Swal.fire({
        title: t("oops"),
        text: "You need to login!",
        icon: "warning",
        allowOutsideClick: false,
        showCancelButton: false,
        customClass: {
          confirmButton: "Swal-confirm-buttons",
          cancelButton: "Swal-cancel-buttons",
        },
        confirmButtonText: t("ok"),
      }).then((result) => {
        if (result.isConfirmed) {
          setShowModal(true);
        }
      });
      return false;
    }

    if (webSettings.demo_mode && user?.is_demo_user) {
      Swal.fire({
        title: t("oops"),
        text: t("notAllowdDemo"),
        icon: "warning",
        showCancelButton: false,
        customClass: {
          confirmButton: "Swal-confirm-buttons",
          cancelButton: "Swal-cancel-buttons",
        },
        confirmButtonText: t("ok"),
      });
      return false;
    }

    trackEvent('begin_checkout', { plan_id: data?.id, price: data?.price });
    setSelectedPayAsYouGo(null);
    setPriceData(data);

    // Handle free packages
    if (data?.package_type === "free") {
      // Confirm before assigning free package
      Swal.fire({
        title: t("areYouSure"),
        text: t("areYouSureToBuyThisFreePackage"),
        icon: "warning",
        showCancelButton: true,
        customClass: {
          confirmButton: "Swal-confirm-buttons",
          cancelButton: "Swal-cancel-buttons",
        },
        cancelButtonColor: "#d33",
        confirmButtonText: t("yes"),
        cancelButtonText: t("no"),
      }).then((result) => {
        if (result.isConfirmed) {
          handleFreePackage(data);
        }
      });
      return;
    }

    // Handle paid packages based on active payment methods
    if (isUserLoggedIn) {
      const hasOnlinePayment = hasActiveOnlinePayment();

      if (hasOnlinePayment && bankTransferActive) {
        setShowPaymentSelection(true);
      } else if (hasOnlinePayment) {
        setShowPaymentSelection(true);
      } else if (bankTransferActive) {
        setShowPaymentSelection(true);
      } else {
        Swal.fire({
          title: t("oops"),
          text: t("noPaymentActive") || "No payment method is active",
          icon: "warning",
          showCancelButton: false,
          customClass: {
            confirmButton: "Swal-confirm-buttons",
            cancelButton: "Swal-cancel-buttons",
          },
          confirmButtonText: t("ok"),
        }).then(() => {
          router.push(`/contact-us/?lang=${lang}`);
        });
      }
    }
  };

  // Handle free package assignment
  const getPostPurchaseRedirect = async () => {
    const isUserRoute = router.asPath?.includes("/subscription-plan");
    const isApprovedAgent = user?.is_agent === true && user?.become_agent_status === "approved";

    if (isUserRoute || !isApprovedAgent) {
      await fetchPackages();
      return null;
    }

    return `/agent/dashboard?lang=${lang}`;
  };

  const handleFreePackage = async (data) => {
    try {
      const res = await assignFreePackageApi({
        package_id: data?.id,
      });
      if (!res?.error) {
        toast.success(t(res?.message));
        trackEvent(
          'purchase',
          { transaction_id: undefined, value: 0, item_category: data?.package_type },
          { clarity: true }
        );
        const redirectPath = await getPostPurchaseRedirect();
        if (redirectPath) {
          router.push(redirectPath);
        }
      } else {
        console.error("Error Assigning Free Package:", res?.message);
        toast.error(t(res?.message) || t("errorOccurred"));
      }
    } catch (error) {
      console.error("Error Assigning Free Package:", error);
      toast.error(t(error?.message) || t("errorOccurred"));
    } finally {
      setLoading(false);
    }
  };

  // Handle online payment selection — directly triggers the payment handler with synchronous billingMetadata
  const handleOnlinePayment = (selectedGateway, billingMetadata = {}) => {
    setShowPaymentSelection(false);
    if (billingMetadata && priceData) {
      setPriceData((prev) => ({
        ...prev,
        billingMetadata,
      }));
    }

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
        if (FlutterwaveActive) handleFlutterwavePayment(billingMetadata);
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

  // Close payment selection modal
  const handleClosePaymentSelection = () => {
    setShowPaymentSelection(false);
    setSelectedPayAsYouGo(null);
  };

  // Payment handlers — popup-based flow
  const {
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
    priceData,
    payAsYouGoId: selectedPayAsYouGo?.id,
    setLoading,
    router,
    onPaymentSuccess: async () => {
      await fetchPackages();
    },
  });

  // Clean up message listener on unmount
  useEffect(() => {
    return () => {
      cleanupListener();
    };
  }, [cleanupListener]);

  // Generate skeleton cards while loading
  const renderSkeletonCards = () => {
    return [...Array(4)].map((_, index) => (
      <CarouselItem key={`skeleton-${index}`} className="md:basis-1/2 lg:basis-1/3 xl:basis-1/4">
        <SubscriptionSkeletonCard />
      </CarouselItem>
    ));
  };

  // Function to check if any online payment gateway is active
  const hasActiveOnlinePayment = () => {
    return (
      stripeActive ||
      razorpayActive ||
      payStackActive ||
      payPalActive ||
      FlutterwaveActive ||
      cashFreeActive ||
      phonepeActive ||
      midtransActive ||
      easebuzzActive ||
      instamojoActive ||
      juspayActive ||
      payglocalActive
    );
  };

  // Empty state when no packages are available
  const renderEmptyState = () => (
    <div className="flex w-full flex-col items-center justify-center px-4 py-16">
      <NoDataFound />
    </div>
  );

  const renderCarouselControls = (dotsClassName = "") => (
    <div className="mt-4 sm:mt-6 md:mt-8 lg:mt-12 flex justify-center gap-3">
      <CarouselPrevious variant="outline" className="bg-transparent border-0 shadow-none text-lg static h-10 w-10 shrink-0 translate-x-0 translate-y-0 md:flex [&>svg]:!size-5 rtl:rotate-180" />
      <CarouselDots className={`min-w-0 justify-center px-0 ${dotsClassName}`} />
      <CarouselNext variant="outline" className="bg-transparent border-0 shadow-none text-lg static h-10 w-10 shrink-0 translate-x-0 translate-y-0 md:flex [&>svg]:!size-5 rtl:rotate-180" />
    </div>
  );

  if (page === "become-agent" && packagedata && packagedata.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {!isAgentSubscriptionSwiper && (
        <NewBreadcrumb
          title={t("subscriptionPlan")}
          items={[{ href: "/subscription-plan", label: t("subscriptionPlan") }]}
        />
      )}

      {/* Role Plan Tabs (User, Agent, Agency, Builder) */}
      {!isAgentSubscriptionSwiper && page === "subscription-plan" && (
        <div className="container mx-auto px-4 pt-6">
          <div className="flex items-center justify-center sm:justify-start">
            <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-border bg-muted p-1.5 shadow-soft-xs">
              <button
                type="button"
                onClick={() => handleTabChange("user")}
                className={`flex select-none items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-base ${
                  activePlanTab === "user" || activePlanTab === "owner"
                    ? "primaryColor border border-border bg-card shadow-soft-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FaUser className={`h-4 w-4 ${activePlanTab === "user" || activePlanTab === "owner" ? "primaryColor" : "text-muted-foreground"}`} />
                <span>{t("userPlans") || "User Plans"}</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("agent")}
                className={`flex select-none items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-base ${
                  activePlanTab === "agent" || activePlanTab === "dealer"
                    ? "primaryColor border border-border bg-card shadow-soft-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FaStore className={`h-4 w-4 ${activePlanTab === "agent" || activePlanTab === "dealer" ? "primaryColor" : "text-muted-foreground"}`} />
                <span>{t("agentPlans") || t("dealerPlans") || "Agent Plans"}</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("agency")}
                className={`flex select-none items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-base ${
                  activePlanTab === "agency"
                    ? "primaryColor border border-border bg-card shadow-soft-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FaBriefcase className={`h-4 w-4 ${activePlanTab === "agency" ? "primaryColor" : "text-muted-foreground"}`} />
                <span>{t("agencyPlans") || "Agency Plans"}</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("builder")}
                className={`flex select-none items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-base ${
                  activePlanTab === "builder"
                    ? "primaryColor border border-border bg-card shadow-soft-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FaBuilding className={`h-4 w-4 ${activePlanTab === "builder" ? "primaryColor" : "text-muted-foreground"}`} />
                <span>{t("builderPlans") || "Builder Plans"}</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("buyer")}
                className={`flex select-none items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-base ${
                  activePlanTab === "buyer"
                    ? "primaryColor border border-border bg-card shadow-soft-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FaCrown className={`h-4 w-4 ${activePlanTab === "buyer" ? "primaryColor" : "text-muted-foreground"}`} />
                <span>{t("buyerPrimePlans") || "Buyer Prime"}</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("tenant")}
                className={`flex select-none items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-base ${
                  activePlanTab === "tenant"
                    ? "primaryColor border border-border bg-card shadow-soft-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FaHome className={`h-4 w-4 ${activePlanTab === "tenant" ? "primaryColor" : "text-muted-foreground"}`} />
                <span>{t("tenantPlans") || "Tenant Plans"}</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("commercial")}
                className={`flex select-none items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-base ${
                  activePlanTab === "commercial"
                    ? "primaryColor border border-border bg-card shadow-soft-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FaStore className={`h-4 w-4 ${activePlanTab === "commercial" ? "primaryColor" : "text-muted-foreground"}`} />
                <span>{t("commercialPlans") || "Commercial"}</span>
              </button>
              <Link
                href="/service-provider/subscription"
                className="flex select-none items-center gap-2 rounded-xl border border-dashed border-primary/40 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary transition-all hover:bg-primary/10 md:text-base"
              >
                <FaTools className="h-4 w-4" />
                <span>{t("serviceProviderPlans") || "Service Providers"}</span>
                <FaArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Owner / User Intent Sub-Tabs (WP-2) */}
          {activePlanTab === "user" && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="text-xs font-semibold text-muted-foreground">
                {t("listingIntent") || "Listing Intent:"}
              </span>
              {[
                { key: "ALL", label: t("all") || "All" },
                { key: "SELL", label: t("sell") || "Sell" },
                { key: "RENT", label: t("rent") || "Rent" },
                { key: "PG", label: t("pg") || "PG / Hostel" },
                { key: "COMMERCIAL", label: t("commercial") || "Commercial" },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setOwnerIntent(item.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    ownerIntent === item.key
                      ? "primaryBg text-white shadow-sm"
                      : "border border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <section id="subscription" className={`${page === "become-agent" || page === "subscription-plan" ? "px-4 py-6 sm:py-8 md:py-10 lg:py-12" : ""} ${isAgentSubscriptionSwiper ? "bg-muted/40" : ""}`}>
        <div className="container mx-auto">
          <div className={`flex flex-col gap-6 sm:gap-8 md:gap-10 lg:gap-12 ${isAgentSubscriptionSwiper ? "items-center " : "items-start"} `}>

            {page === "become-agent" && (
              <span className='primaryBorderColor primaryBgLight08 primaryColor flex items-center justify-center rounded-full border p-4 text-sm font-medium md:text-base'>{t("simpleTransparentPricing")}</span>
            )}

            {page === "become-agent" && (<div className={`flex flex-col gap-1 sm:gap-2 md:gap-3 lg:gap-4 ${isAgentSubscriptionSwiper ? "mx-auto max-w-4xl text-center" : ""}`}>
              <div className="text-xl font-bold text-foreground md:text-3xl lg:text-[32px]">
                {t("subscriptionSectionTitle")}
              </div>
              <div className="text-base text-muted-foreground">
                {t("subscriptionSectionDescription")}
              </div>
            </div>
            )}

            {/* Header Info */}
            {!isAgentSubscriptionSwiper && page === "subscription-plan" && (
              <div className="flex flex-col gap-1 sm:gap-2">
                <span className="primaryColor text-xs font-extrabold uppercase tracking-wider">
                  {activePlanTab === "builder"
                    ? (t("builderPlans") || "Builder Plans")
                    : (activePlanTab === "agency"
                      ? (t("agencyPlans") || "Agency Plans")
                      : (activePlanTab === "agent" || activePlanTab === "dealer"
                        ? (t("agentPlans") || t("dealerPlans") || "Agent Plans")
                        : (activePlanTab === "buyer"
                          ? (t("buyerPrimePlans") || "Buyer Prime Plans")
                          : (activePlanTab === "tenant"
                            ? (t("tenantPlans") || "Tenant Plans")
                            : (activePlanTab === "commercial"
                              ? (t("commercialPlans") || "Commercial Plans")
                              : (t("userPlans") || "User Plans"))))))}
                </span>
                <h1 className="text-2xl font-bold text-foreground md:text-3xl lg:text-4xl">
                  {activePlanTab === "builder"
                    ? (t("builderPlansHeadline") || "Tailored plans for builders and developers")
                    : (activePlanTab === "agency"
                      ? (t("agencyPlansHeadline") || "Enterprise solutions for real estate agencies")
                      : (activePlanTab === "agent" || activePlanTab === "dealer"
                        ? (t("dealerPlansHeadline") || "High-impact listing plans for real estate agents")
                        : (activePlanTab === "buyer"
                          ? (t("buyerPrimeHeadline") || "Unlock Prime Exclusive owner properties & early alerts")
                          : (activePlanTab === "tenant"
                            ? (t("tenantPlansHeadline") || "Zero-brokerage owner contacts for tenants")
                            : (activePlanTab === "commercial"
                              ? (t("commercialPlansHeadline") || "Dedicated plans for commercial offices, retail & warehouses")
                              : (t("userPlansHeadline") || "Affordable plans for individual property owners"))))))}
                </h1>
              </div>
            )}

            {loading ? (
              <Carousel opts={carouselOptions} className="relative w-full">
                <CarouselContent>
                  {renderSkeletonCards()}
                </CarouselContent>
                {renderCarouselControls()}
              </Carousel>
            ) : packagedata && packagedata.length > 0 ? (
              <Carousel opts={carouselOptions} className="relative w-full">
                <CarouselContent>
                  {packagedata.map((data, index) => (
                    <CarouselItem key={index} className={`flex h-full ${!isAgentSubscriptionSwiper ? "md:basis-1/2 lg:basis-1/3" : "md:basis-1/2 lg:basis-1/3 xl:basis-1/4"}`}>
                      <SubscriptionCard
                        data={data}
                        index={index + 1}
                        allFeatures={allFeatures}
                        subscribePayment={subscribePayment}
                        page={page}
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
                {renderCarouselControls("p-3 [&>div]:flex-wrap")}
              </Carousel>
            ) : (
              renderEmptyState()
            )}

            {/* Pay-As-You-Go Single Listing & Add-On Credits */}
            {!isAgentSubscriptionSwiper && (() => {
              const rawPayAsYouGo = Array.isArray(payAsYouGoList)
                ? payAsYouGoList
                : (packagesQuery.data?.pay_as_you_go || []);
              const payAsYouGoItems = rawPayAsYouGo.filter((item) => Number(item.status) === 1);
              const creditEntries = Object.entries(payAsYouGoCredits || {}).filter(([, count]) => Number(count) > 0);
              const currencySymbol = webSettings?.currency_symbol || "$";

              if (payAsYouGoItems.length === 0 && creditEntries.length === 0) {
                return null;
              }

              const handleBuyPayAsYouGo = (addon) => {
                if (!isUserLoggedIn) {
                  setShowModal(true);
                  return;
                }
                if (webSettings?.demo_mode && user?.is_demo_user) {
                  Swal.fire({
                    title: t("oops"),
                    text: t("notAllowdDemo"),
                    icon: "warning",
                    showCancelButton: false,
                    customClass: {
                      confirmButton: "Swal-confirm-buttons",
                      cancelButton: "Swal-cancel-buttons",
                    },
                    confirmButtonText: t("ok"),
                  });
                  return;
                }
                if (!(hasActiveOnlinePayment() || bankTransferActive)) {
                  Swal.fire({
                    title: t("oops"),
                    text: t("noPaymentActive") || "No payment method is active",
                    icon: "warning",
                    showCancelButton: false,
                    customClass: {
                      confirmButton: "Swal-confirm-buttons",
                      cancelButton: "Swal-cancel-buttons",
                    },
                    confirmButtonText: t("ok"),
                  }).then(() => {
                    router.push(`/contact-us/?lang=${lang}`);
                  });
                  return;
                }
                trackEvent("begin_checkout", {
                  plan_id: addon?.id,
                  price: addon?.price,
                  item_category: "pay_as_you_go",
                });
                setSelectedPayAsYouGo(addon);
                setPriceData(addon);
                setShowPaymentSelection(true);
              };

              return (
                <div className="w-full rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-primary">
                        {t("payAsYouGo") || "Pay As You Go"}
                      </span>
                      <h3 className="text-lg font-bold text-foreground sm:text-xl">
                        {t("needMoreListings") || "Listing Limit Reached? Add Single Listings Anytime"}
                      </h3>
                    </div>
                    {creditEntries.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-muted-foreground">
                          {t("activeCredits") || "Your Credits:"}
                        </span>
                        {creditEntries.map(([creditType, count]) => (
                          <span
                            key={creditType}
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                          >
                            {creditType.replace(/_/g, " ")}: {count}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {payAsYouGoItems.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {t("noPayAsYouGoAvailable") || "No pay-as-you-go credit packs are currently available."}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {(() => {
                        const groupedMap = new Map();
                        payAsYouGoItems.forEach((item) => {
                          const gKey = item.group_key || `single-${item.id}`;
                          if (!groupedMap.has(gKey)) groupedMap.set(gKey, []);
                          groupedMap.get(gKey).push(item);
                        });
                        return Array.from(groupedMap.entries()).map(([gKey, tiers]) => {
                          const selectedTierId = selectedGroupTiers[gKey];
                          const addon =
                            tiers.find((item) => String(item.id) === String(selectedTierId)) ||
                            tiers[0];
                          const creditsCount = Number(addon.credits) || 1;
                          const durationDays = Number(addon.duration_days) || 30;
                          const listingDurationDays = addon.listing_duration_days
                            ? Number(addon.listing_duration_days)
                            : null;
                          return (
                            <div
                              key={gKey}
                              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center"
                            >
                              <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-bold text-foreground capitalize">
                                    {addon.name || `${addon.type} Listing Credit`}
                                  </span>
                                  {addon.user_type && addon.user_type !== "all" && (
                                    <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-semibold uppercase text-primary">
                                      {t(addon.user_type) || addon.user_type}
                                    </span>
                                  )}
                                  {tiers.length > 1 && (
                                    <span className="rounded-md bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                                      {t("sachetPack") || "Sachet Pack"}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  {addon.description ||
                                    (addon.type === "project"
                                      ? t("payAsYouGoDescriptionProject")
                                      : t("payAsYouGoDescription"))}
                                </p>
                                {tiers.length > 1 && (
                                  <div className="pt-1">
                                    <select
                                      aria-label={t("selectTier") || "Select tier"}
                                      value={addon.id}
                                      onChange={(e) =>
                                        setSelectedGroupTiers((prev) => ({
                                          ...prev,
                                          [gKey]: e.target.value,
                                        }))
                                      }
                                      className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
                                    >
                                      {tiers.map((tier) => (
                                        <option key={tier.id} value={tier.id}>
                                          {tier.tier_label || tier.name || `${tier.credits} Credits`} — {currencySymbol}{tier.price}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                )}
                                <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-muted-foreground">
                                  <span className="rounded bg-muted px-2 py-0.5">
                                    {creditsCount} {creditsCount === 1 ? (t("credit") || "Credit") : (t("credits") || "Credits")}
                                  </span>
                                  <span className="rounded bg-muted px-2 py-0.5">
                                    {t("packValidity") || "Pack Validity"}: {durationDays} {t("days") || "Days"}
                                  </span>
                                  {listingDurationDays && (
                                    <span className="rounded bg-primary/10 px-2 py-0.5 text-primary">
                                      {t("listingLiveDuration") || "Listing Live"}: {listingDurationDays} {t("days") || "Days"}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                                <span className="text-lg font-extrabold text-primary">
                                  {currencySymbol}{addon.price}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleBuyPayAsYouGo(addon)}
                                  className="primaryBg rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
                                >
                                  {t("buyNow") || "Buy Credit"}
                                </button>
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  )}
                </div>
              );
            })()}

            {page === "become-agent" && (
              <SubscriptionBenefits
                packages={packagedata}
                features={allFeatures}
                page={page}
                currencySymbol={webSettings?.currency_symbol}
              />
            )}

            {/* Dealer Specific Sections (BOSS Banner & Services & Benefits) */}
            {!isAgentSubscriptionSwiper && page === "subscription-plan" && activePlanTab === "dealer" && (
              <>
                {/* BOSS Promotion Banner (Broker Owner Supply Solution) */}
                <div className="flex w-full flex-col items-center justify-between gap-6 rounded-2xl border border-primary/20 bg-primary/5 p-5 shadow-card md:flex-row sm:p-7">
                  <div className="flex items-center gap-4">
                    <div className="primaryBg flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-soft-md">
                      <FaKey className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-extrabold text-foreground sm:text-xl">
                          {t("bossTitle")}
                        </span>
                        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">New</span>
                      </div>
                      <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">
                        {t("bossSubtitle")}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const bossPkg = packagedata.find(p => p.name?.toLowerCase().includes("boss"));
                      if (bossPkg) {
                        subscribePayment(new Event("click"), bossPkg);
                      } else {
                        toast.success("BOSS Plan details: 50 owner leads/month at ₹999/mo");
                      }
                    }}
                    className="primaryBg shrink-0 rounded-xl px-6 py-2.5 text-sm font-semibold text-white shadow-soft-sm transition-all hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {t("viewPlans")}
                  </button>
                </div>

                {/* Other Services for Dealers */}
                <div className="flex w-full flex-col gap-5 pt-4">
                  <div>
                    <h3 className="text-xl font-bold text-foreground md:text-2xl">
                      {t("otherServicesForDealers")}
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {/* 1. Banners */}
                    <div className="flex flex-col justify-between rounded-2xl border border-border border-t-4 border-t-amber-500 bg-card p-5 shadow-card transition-all hover:shadow-card-hover">
                      <div className="flex flex-col gap-2">
                        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                          <FaBullhorn className="h-5 w-5" />
                        </div>
                        <h4 className="text-base font-bold text-foreground">{t("serviceBannersTitle")}</h4>
                        <p className="text-xs leading-relaxed text-muted-foreground">{t("serviceBannersDesc")}</p>
                      </div>
                      <div className="mt-4 border-t border-border pt-3">
                        <span className="primaryColor inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold hover:underline">
                          {t("knowMore")} <FaArrowRight className="h-2.5 w-2.5 rtl:rotate-180" />
                        </span>
                      </div>
                    </div>

                    {/* 2. Featured Listing */}
                    <div className="flex flex-col justify-between rounded-2xl border border-border border-t-4 border-t-blue-500 bg-card p-5 shadow-card transition-all hover:shadow-card-hover">
                      <div className="flex flex-col gap-2">
                        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                          <FaAward className="h-5 w-5" />
                        </div>
                        <h4 className="text-base font-bold text-foreground">{t("serviceFeaturedListingTitle")}</h4>
                        <p className="text-xs leading-relaxed text-muted-foreground">{t("serviceFeaturedListingDesc")}</p>
                      </div>
                      <div className="mt-4 border-t border-border pt-3">
                        <span className="primaryColor inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold hover:underline">
                          {t("knowMore")} <FaArrowRight className="h-2.5 w-2.5 rtl:rotate-180" />
                        </span>
                      </div>
                    </div>

                    {/* 3. Featured Project */}
                    <div className="flex flex-col justify-between rounded-2xl border border-border border-t-4 border-t-teal-500 bg-card p-5 shadow-card transition-all hover:shadow-card-hover">
                      <div className="flex flex-col gap-2">
                        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                          <FaStar className="h-5 w-5" />
                        </div>
                        <h4 className="text-base font-bold text-foreground">{t("serviceFeaturedProjectTitle")}</h4>
                        <p className="text-xs leading-relaxed text-muted-foreground">{t("serviceFeaturedProjectDesc")}</p>
                      </div>
                      <div className="mt-4 border-t border-border pt-3">
                        <span className="primaryColor inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold hover:underline">
                          {t("knowMore")} <FaArrowRight className="h-2.5 w-2.5 rtl:rotate-180" />
                        </span>
                      </div>
                    </div>

                    {/* 4. Premium Plan */}
                    <div className="flex flex-col justify-between rounded-2xl border border-border border-t-4 border-t-indigo-500 bg-card p-5 shadow-card transition-all hover:shadow-card-hover">
                      <div className="flex flex-col gap-2">
                        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                          <FaGem className="h-5 w-5" />
                        </div>
                        <h4 className="text-base font-bold text-foreground">{t("servicePremiumPlanTitle")}</h4>
                        <p className="text-xs leading-relaxed text-muted-foreground">{t("servicePremiumPlanDesc")}</p>
                      </div>
                      <div className="mt-4 border-t border-border pt-3">
                        <span className="primaryColor inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold hover:underline">
                          {t("knowMore")} <FaArrowRight className="h-2.5 w-2.5 rtl:rotate-180" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Why Upgrade My Posting Benefits */}
                <div className="flex w-full flex-col gap-5 pt-6">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">WHY UPGRADE MY POSTING?</span>
                    <h3 className="mt-1 text-xl font-bold text-foreground md:text-2xl">
                      {t("whyUpgradeMyPosting")}
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex items-start gap-4 rounded-2xl border border-border bg-card p-6 shadow-card">
                      <div className="primaryColor primaryBgLight08 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-black">
                        01
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-foreground">{t("appearHigherInSearches")}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {t("appearHigherDesc")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 rounded-2xl border border-border bg-card p-6 shadow-card">
                      <div className="primaryColor primaryBgLight08 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-black">
                        02
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-foreground">{t("hassleFreeSelling")}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {t("hassleFreeDesc")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Builder Specific Sections (Curated Builder Services & Showcase) */}
            {!isAgentSubscriptionSwiper && page === "subscription-plan" && activePlanTab === "builder" && (
              <>
                {/* Other Services for Builders */}
                <div className="flex w-full flex-col gap-5 pt-4">
                  <div>
                    <h3 className="text-xl font-bold text-foreground md:text-2xl">
                      {t("otherServicesForBuilders")}
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {/* 1. Banners */}
                    <div className="flex flex-col justify-between rounded-2xl border border-border border-t-4 border-t-amber-500 bg-card p-5 shadow-card transition-all hover:shadow-card-hover">
                      <div className="flex flex-col gap-2">
                        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                          <FaBullhorn className="h-5 w-5" />
                        </div>
                        <h4 className="text-base font-bold text-foreground">{t("serviceBannersTitle")}</h4>
                        <p className="text-xs leading-relaxed text-muted-foreground">{t("serviceBannersDesc")}</p>
                      </div>
                      <div className="mt-4 border-t border-border pt-3">
                        <span className="primaryColor inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold hover:underline">
                          {t("knowMore")} <FaArrowRight className="h-2.5 w-2.5 rtl:rotate-180" />
                        </span>
                      </div>
                    </div>

                    {/* 2. Featured Project */}
                    <div className="flex flex-col justify-between rounded-2xl border border-border border-t-4 border-t-teal-500 bg-card p-5 shadow-card transition-all hover:shadow-card-hover">
                      <div className="flex flex-col gap-2">
                        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                          <FaStar className="h-5 w-5" />
                        </div>
                        <h4 className="text-base font-bold text-foreground">{t("serviceFeaturedProjectTitle")}</h4>
                        <p className="text-xs leading-relaxed text-muted-foreground">{t("serviceFeaturedProjectDesc")}</p>
                      </div>
                      <div className="mt-4 border-t border-border pt-3">
                        <span className="primaryColor inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold hover:underline">
                          {t("knowMore")} <FaArrowRight className="h-2.5 w-2.5 rtl:rotate-180" />
                        </span>
                      </div>
                    </div>

                    {/* 3. New Project */}
                    <div className="flex flex-col justify-between rounded-2xl border border-border border-t-4 border-t-orange-500 bg-card p-5 shadow-card transition-all hover:shadow-card-hover">
                      <div className="flex flex-col gap-2">
                        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
                          <FaBuilding className="h-5 w-5" />
                        </div>
                        <h4 className="text-base font-bold text-foreground">{t("serviceNewProjectTitle")}</h4>
                        <p className="text-xs leading-relaxed text-muted-foreground">{t("serviceNewProjectDesc")}</p>
                      </div>
                      <div className="mt-4 border-t border-border pt-3">
                        <span className="primaryColor inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold hover:underline">
                          {t("knowMore")} <FaArrowRight className="h-2.5 w-2.5 rtl:rotate-180" />
                        </span>
                      </div>
                    </div>

                    {/* 4. Project Gallery */}
                    <div className="flex flex-col justify-between rounded-2xl border border-border border-t-4 border-t-purple-500 bg-card p-5 shadow-card transition-all hover:shadow-card-hover">
                      <div className="flex flex-col gap-2">
                        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                          <FaImages className="h-5 w-5" />
                        </div>
                        <h4 className="text-base font-bold text-foreground">{t("serviceProjectGalleryTitle")}</h4>
                        <p className="text-xs leading-relaxed text-muted-foreground">{t("serviceProjectGalleryDesc")}</p>
                      </div>
                      <div className="mt-4 border-t border-border pt-3">
                        <span className="primaryColor inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold hover:underline">
                          {t("knowMore")} <FaArrowRight className="h-2.5 w-2.5 rtl:rotate-180" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Testimonials snippet for both tabs */}
            {!isAgentSubscriptionSwiper && page === "subscription-plan" && (
              <div className="flex w-full flex-col gap-4 pt-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">TESTIMONIALS</span>
                  <h3 className="mt-1 text-xl font-bold text-foreground md:text-2xl">
                    {t("whatHappyCustomersSay")}
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-card">
                    <p className="text-xs italic text-muted-foreground sm:text-sm">
                      &quot;Upgrading to Dealer Sachet Pack tripled our verified buyer inquiries within the first week. The dedicated relationship manager support is outstanding.&quot;
                    </p>
                    <div className="mt-4 flex items-center gap-3 border-t border-border pt-3">
                      <div className="primaryColor primaryBgLight08 flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold">
                        VS
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-foreground">Vikramaditya S.</h5>
                        <p className="text-[10px] text-muted-foreground">Principal Broker, Apex Realty</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-card">
                    <p className="text-xs italic text-muted-foreground sm:text-sm">
                      &quot;BOSS lead subscriptions give us direct owner connects without intermediary delay. Our closing cycle decreased by 40%.&quot;
                    </p>
                    <div className="mt-4 flex items-center gap-3 border-t border-border pt-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/10 text-xs font-bold text-blue-600 dark:text-blue-400">
                        RM
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-foreground">Rajesh Mehta</h5>
                        <p className="text-[10px] text-muted-foreground">Managing Director, Mehta Estates</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-card">
                    <p className="text-xs italic text-muted-foreground sm:text-sm">
                      &quot;The Builder Enterprise Showcase provided exceptional high-intent buyer footfall for our Sobha Renaissance project.&quot;
                    </p>
                    <div className="mt-4 flex items-center gap-3 border-t border-border pt-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-500/10 text-xs font-bold text-purple-600 dark:text-purple-400">
                        PG
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-foreground">Pirojsha Godrej</h5>
                        <p className="text-[10px] text-muted-foreground">Executive Director, Godrej Properties</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!isAgentSubscriptionSwiper && page === "subscription-plan" && (
              <div className="w-full">
                <RequestCallbackCard
                  source={`subscription_${activePlanTab}`}
                  title={t("needHelpChoosingPlan") || "Not sure which plan fits your portfolio?"}
                  subtitle={t("requestCallbackSubtitle") || "Talk to our dedicated real estate relationship manager for custom pricing and enterprise onboarding."}
                />
              </div>
            )}

          </div>
        </div>
      </section>

      {showModal && (
        <LoginModal showLogin={showModal} setShowLogin={setShowModal} />
      )}
      {showPaymentSelection && (
        <PaymentSelectionModal
          isOpen={showPaymentSelection}
          onClose={handleClosePaymentSelection}
          onOnlinePayment={handleOnlinePayment}
          stripeActive={stripeActive}
          razorpayActive={razorpayActive}
          payStackActive={payStackActive}
          payPalActive={payPalActive}
          flutterwaveActive={FlutterwaveActive}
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
          packageId={selectedPayAsYouGo ? undefined : priceData?.id}
          payAsYouGoId={selectedPayAsYouGo?.id}
          priceData={priceData}
          CurrencySymbol={webSettings?.currency_symbol}
        />
      )}
    </div>
  );
};

export default SubscriptionSwiper;
