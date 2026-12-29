
import PanoramaViewerModal from './PanoramaViewerModal';
import PropertyFloorPlanTabs from './PropertyFloorPlanTabs';
import PropertyReviewsSection from './PropertyReviewsSection';
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import * as api from "@/api/apiRoutes";
import { checkPackageAvailable } from "@/utils/checkPackages/checkPackage";
import { PackageTypes } from "@/utils/checkPackages/packageTypes";
import OwnerDetailsCard from "../owner-details-card/OwnerDetailsCard";
import PropertyGallery from "./PropertyGallery";
import DetailNavigation from "../property-detail/DetailNavigation";
import AboutProperty from "./AboutProperty";
import MortgageLoanCalculator from "./MortgageLoanCalculator";
import PropertyAddress from "./PropertyAddress";
import FeaturesAmenities from "./FeatureAmenities";
import Video from "./Video";
import { useDispatch, useSelector } from "react-redux";
import Swal from "sweetalert2";
import { useTranslation } from "../context/TranslationContext";
import FileAttachments from "../project-details/FileAttachments";
import { setCacheChat } from "@/redux/slices/cacheSlice";
import toast from "react-hot-toast";
import ReportModal from "./ReportModal";
import LoginModal from "../modal/LoginModal";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import PropertyInfoBanner from "./PropertyInfoBanner";
import ShareDialog from "../reusable-components/ShareDialog";
import { BiSolidErrorAlt } from "react-icons/bi";
import SimilarPropertySlider from "./SimilarPropertySlider";
import { PropertyDetailSkeleton } from "../skeletons/property-skeletons";
import { Calendar, CreditCard, Lock, Calculator, Smartphone, Users, Map, AlertTriangle, ArrowRight, Globe } from "lucide-react";
import { isSupported } from "firebase/messaging";
import { capitalizeFirstLetter, showLoginSwal } from "@/utils/helperFunction";
import LightBox from "./LightBox";
import { useIsMobile } from "@/hooks/use-mobile";
import MobileBottomSheet from "../mobile-bottom-sheet/MobileBottomSheet";
import { AppointmentScheduleModal } from "../appointment-modal";
import NoDataFound from "../no-data-found/NoDataFound";
import { useQuery } from "@tanstack/react-query";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import dynamic from "next/dynamic";
import PropertyValuationCard from "../valuation/PropertyValuationCard";
import PropertyProptechActionBar from "./PropertyProptechActionBar";
import PropertyLivabilityCard from "../livability/PropertyLivabilityCard";
import PropertyStampDutyCalculator from "../calculator/PropertyStampDutyCalculator";
import PropertyBrochureButton from "../brochure/PropertyBrochureButton";
import { propertyDetailQueryDef, propertyDetailAdBannersQueryDef } from "@/lib/propertyDetailQueries";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import { trackEvent } from "@/utils/analytics";
import { useAuthStatus } from "@/hooks/useAuthStatus";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { useActiveCountryId } from "@/hooks/useActiveCountryId";
import { useIntelligenceConfig } from "@/hooks/useIntelligenceConfig";

const TokenDepositModal = dynamic(() => import("@/components/builder/TokenDepositModal"), { ssr: false });
const DocumentVaultModal = dynamic(() => import("@/components/vault/DocumentVaultModal"), { ssr: false });
const FinancialCalculatorsModal = dynamic(() => import("@/components/calculators/FinancialCalculatorsModal"), { ssr: false });
const BankApprovalBadges = dynamic(() => import("@/components/builder/BankApprovalBadges"), { ssr: false });
const ConstructionTimeline = dynamic(() => import("@/components/builder/ConstructionTimeline"), { ssr: false });
const JantriVsMarketRateCard = dynamic(() => import("./JantriVsMarketRateCard"), { ssr: false });
const NeighborhoodCommuteCard = dynamic(() => import("./NeighborhoodCommuteCard"), { ssr: false });
const LandLegalSpecificationCard = dynamic(() => import("./LandLegalSpecificationCard"), { ssr: false });
const PgAndCommercialRoiCard = dynamic(() => import("./PgAndCommercialRoiCard"), { ssr: false });
const CommercialDukanSpecsCard = dynamic(() => import("@/components/commercial/CommercialDukanSpecsCard"), { ssr: false });
const PhoneUnlockModal = dynamic(() => import("./PhoneUnlockModal"), { ssr: false });
const RoomCategorizedPhotoGallery = dynamic(() => import("./RoomCategorizedPhotoGallery"), { ssr: false });
const PropertyBrochureDownloadCard = dynamic(() => import("./PropertyBrochureDownloadCard"), { ssr: false });
const LocationEnergyDetailsCard = dynamic(() => import("@/components/energy/LocationEnergyDetailsCard"), { ssr: false });
const ReportListingSoldModal = dynamic(() => import("@/components/hygiene/ReportListingSoldModal"), { ssr: false });
const BuyAbilityBadge = dynamic(() => import("@/components/affordability/BuyAbilityBadge"), { ssr: false });
const FamilyCoShoppingRoomModal = dynamic(() => import("@/components/coshopping/FamilyCoShoppingRoomModal"), { ssr: false });
const SundayTourPlannerModal = dynamic(() => import("@/components/tours/SundayTourPlannerModal"), { ssr: false });
const ContextualIntelligenceMarketplaceSection = dynamic(() => import("@/components/intelligence/ContextualIntelligenceMarketplaceSection"), { ssr: false });

const PropertyDetails = () => {
  const t = useTranslation();
  const router = useRouter();
  const dispatch = useDispatch();
  const query = router.query;
  const { lang } = router.query;
  const [isMessagingSupported, setIsMessagingSupported] = useState(false);
  const [notificationPermissionGranted, setNotificationPermissionGranted] =
    useState(false);

  const currentUrl = `${process.env.NEXT_PUBLIC_WEB_URL}/property-details/${query.slug}?share=true&lang=${lang}`;
  const slug = query?.slug;
  const language = useActiveLocale();

  const propertyDetailQuery = useQuery(propertyDetailQueryDef(slug, language));

  const isShare = query?.share === "true";
  const isMobile = useIsMobile();
  const [propertyDetails, setPropertyDetails] = useState(() => propertyDetailQuery.data?.data?.[0] || null);
  const [similarProperties, setSimilarProperties] = useState(() => propertyDetailQuery.data?.similar_properties || []);
  const [imageURL, setImageURL] = useState(() => propertyDetailQuery.data?.data?.[0]?.three_d_image || false);
  const [showMap, setShowMap] = useState(false);
  const [showPanoramaModal, setShowPanoramaModal] = useState(false);
  const [isReportModal, setIsReportModal] = useState(false);
  const [interested, setInterested] = useState(() => propertyDetailQuery.data?.data?.[0]?.is_interested || false);
  const [isFavourite, setIsFavourite] = useState(() => Boolean(propertyDetailQuery.data?.data?.[0]?.is_favourite));
  const [isReported, setIsReported] = useState(() => propertyDetailQuery.data?.data?.[0]?.is_reported);
  const [showChat, setShowChat] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(() => !propertyDetailQuery.data);
  const [showReport, setShowReport] = useState(true);
  // Lightbox states
  const [viewerIsOpen, setViewerIsOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const [chatData, setChatData] = useState({
    property_id: "",
    title: "",
    title_image: "",
    user_id: "",
    name: "",
    profile: "",
  });

  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [currentStep, setCurrentStep] = useState(2);
  const [isPropertyFound, setIsPropertyFound] = useState(
    () => !propertyDetailQuery.data || propertyDetailQuery.data?.data?.length !== 0
  );
  const trackedPropertyIdRef = useRef(null);
  const hasMountedAuthRef = useRef(false);
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  const [isVaultModalOpen, setIsVaultModalOpen] = useState(false);
  const [isCalcModalOpen, setIsCalcModalOpen] = useState(false);
  const [isPhoneUnlockOpen, setIsPhoneUnlockOpen] = useState(false);
  const [isReportSoldOpen, setIsReportSoldOpen] = useState(false);
  const [isCoShoppingOpen, setIsCoShoppingOpen] = useState(false);
  const [isSundayTourOpen, setIsSundayTourOpen] = useState(false);

  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector((state) => state.WebSetting?.data);
  const webSettings = webSettingsQuery.data || webSettingsFromRedux;
  const userData = useSelector((state) => state.User?.data);
  const isUserLoggedIn = useAuthStatus();
  const activeCountryId = useSelector((state) => state.CountrySettings?.active_country?.id);
  // SSR-safe snapshot for the ad-banner query's queryKey — see useActiveCountryId.
  const queryCountryId = useActiveCountryId();
  const DistanceSymbol = webSettings?.distance_option;
  const [isPremiumUser, setIsPremiumUser] = useState(null);
  const isPremiumProperty = propertyDetails && propertyDetails?.is_premium;
  const PlaceHolderImg = webSettings?.web_placeholder_logo;
  const userCurrentId = userData?.id;
  const { isModuleVisible } = useIntelligenceConfig();

  const showExactLocation = webSettings?.show_exact_location === "1";
  const userCompleteData = [
    "name",
    "email",
    "mobile",
    "profile",
    "address",
  ].every((key) => userData?.[key]);

  // Function to open lightbox
  const openLightbox = (index) => {
    // The gallery underneath is only blurred, not removed — without this guard, clicking through
    // the blur still opened the real images in the lightbox, bypassing the premium gate entirely.
    if (isPremiumProperty && !isPremiumUser) {
      checkPremiumProperty();
      return;
    }
    setCurrentImage(index);
    setViewerIsOpen(true);
  };

  const handleReportModal = () => {
    setIsReportModal(!isReportModal);
  };

  useEffect(() => {
    const checkMessagingSupport = async () => {
      try {
        const supported = await isSupported();
        setIsMessagingSupported(supported);

        if (supported) {
          const permission = await Notification.requestPermission();
          if (permission === "granted") {
            setNotificationPermissionGranted(true);
          }
        }
      } catch (error) {
        console.error("Error checking messaging support:", error);
      }
    };

    checkMessagingSupport();
  }, [notificationPermissionGranted, isMessagingSupported]);

  useEffect(() => {
    if (!propertyDetailQuery.data) return;
    const response = propertyDetailQuery.data;
    setIsLoading(false);
    if (response?.data?.length === 0) {
      setIsPropertyFound(false);
      return;
    }
    setIsPropertyFound(true);
    setIsReported(response?.data?.[0]?.is_reported);
    setPropertyDetails(response?.data?.[0]);
    setImageURL(response?.data?.[0]?.three_d_image);
    setSimilarProperties(response?.similar_properties);
    setInterested(response?.data?.[0]?.is_interested);
    setIsFavourite(Boolean(response?.data?.[0]?.is_favourite));

    const property = response?.data?.[0];
    if (property?.id && trackedPropertyIdRef.current !== property.id) {
      trackedPropertyIdRef.current = property.id;
      trackEvent('view_item', {
        item_id: property.id,
        item_category: 'property',
        item_variant: property?.property_type,
        price: property?.price,
        city: property?.city,
      });
    }
  }, [propertyDetailQuery.data]);

  // Silent refetch on login/logout so agent-scoped fields stay in sync
  useEffect(() => {
    if (!hasMountedAuthRef.current) {
      hasMountedAuthRef.current = true;
      return;
    }
    if (query.slug && query.slug !== "") {
      propertyDetailQuery.refetch();
    }
  }, [isUserLoggedIn]);

  // Country+lang can bounce back-and-forth (switch, then browser back) while the slug isn't available under the new context yet — refetch so a property that doesn't belong to the newly active country is caught and reported instead of silently keeping the previous country's data on screen.
  const hasMountedCountryRef = useRef(false);
  useEffect(() => {
    if (!hasMountedCountryRef.current) {
      hasMountedCountryRef.current = true;
      return;
    }
    if (query.slug && query.slug !== "") {
      propertyDetailQuery.refetch();
    }
  }, [activeCountryId]);

  useEffect(() => {
    if (!propertyDetailQuery.isError) return;
    setIsLoading(false);
    setIsPropertyFound(false);
    toast.error(t(propertyDetailQuery.error?.message));
  }, [propertyDetailQuery.isError]);

  // Reset to loading whenever the slug itself changes (property-details/[slugA] -> [slugB] client-side) — the lazy useState initializers above only run on mount, so a genuine slug change needs this to show the skeleton again. Skip the very first run (effects fire on mount too) so this doesn't stomp the SSR-hydrated isLoading=false state right after the data-resync effect above just set it.
  const isFirstSlugRender = useRef(true);
  useEffect(() => {
    if (isFirstSlugRender.current) {
      isFirstSlugRender.current = false;
      return;
    }
    // Skip if the new slug's query already resolved from cache in this same render (the
    // data-sync effect above already ran and cleared loading) — otherwise this clobbers it
    // back to true with no further data change left to clear it, sticking on the skeleton.
    if (!propertyDetailQuery.data) {
      setIsLoading(true);
      setIsPropertyFound(true);
    }
  }, [slug]);

  // Property Address Details Section
  const details = [
    { label: t("societyApartment") && t("societyApartment") !== "societyApartment" ? t("societyApartment") : "Society/Apartment", value: propertyDetails?.society },
    { label: t("areaLocality") && t("areaLocality") !== "areaLocality" ? t("areaLocality") : "Area/Locality", value: propertyDetails?.area },
    { label: t("zipPinCode") && t("zipPinCode") !== "zipPinCode" ? t("zipPinCode") : "Zip/Pin Code", value: propertyDetails?.pincode || propertyDetails?.zip_code },
    { label: "Landmark", value: propertyDetails?.landmark },
    { label: t("address"), value: propertyDetails?.address },
    { label: t("country"), value: propertyDetails?.country },
    { label: t("cityVillage") && t("cityVillage") !== "cityVillage" ? t("cityVillage") : "City/Village", value: propertyDetails?.city },

    { label: t("state"), value: propertyDetails?.state },
  ];

  useEffect(() => {
    if (propertyDetails && propertyDetails?.three_d_image) {
      setImageURL(propertyDetails?.three_d_image); // Set Panorama Image
    }
  }, [propertyDetails]);

  useEffect(() => {
    if (imageURL) {
      const initializePanorama = () => {
        const panoramaElement = document.getElementById("panorama");
        if (panoramaElement && typeof window !== "undefined" && window.pannellum?.viewer) {
          window.pannellum.viewer("panorama", {
            type: "equirectangular",
            panorama: imageURL,
            autoLoad: true,
          });
        } else if (!panoramaElement) {
          console.error("Panorama element not found");
        }
      };

      const timer = setTimeout(initializePanorama, 3000); // Slight delay to ensure the element is rendered
      return () => clearTimeout(timer);
    }
  }, [imageURL]);

  const handleShowMap = () => {
    if (isPremiumProperty) {
      if (!userCurrentId) {
        showLoginSwal("oops", "plzLoginFirstToViewMap", () => {
          setShowLoginModal(true);
        }, t);
        return;
      }
      if (isPremiumUser) {
        setShowMap(true);
      } else {
        Swal.fire({
          title: t("opps"),
          text: t("itsPrivatePrperty"),
          icon: "warning",
          allowOutsideClick: true,
          showCancelButton: false,
          customClass: {
            confirmButton: "Swal-confirm-buttons",
            cancelButton: "Swal-cancel-buttons",
          },
        }).then((result) => {
          if (result.isConfirmed) {
            router.push(`/subscription-plan?lang=${lang}`);
          }
        });
      }
    } else {
      setShowMap(true);
    }
  };

  const handleOpenGoogleMap = () => {

    if (isPremiumProperty) {
      if (!userCurrentId) {
        showLoginSwal("oops", "plzLoginFirstToViewMap", () => {
          setShowLoginModal(true);
        }, t);
        return;
      }
      if (isPremiumUser) {
        router.push(
          `https://www.google.com/maps?q=${propertyDetails?.latitude},${propertyDetails?.longitude}`,
        );
      } else {
        Swal.fire({
          title: t("opps"),
          text: t("itsPrivatePrperty"),
          icon: "warning",
          allowOutsideClick: true,
          showCancelButton: false,
          customClass: {
            confirmButton: "Swal-confirm-buttons",
            cancelButton: "Swal-cancel-buttons",
          },
        }).then((result) => {
          if (result.isConfirmed) {
            router.push(`/subscription-plan?lang=${lang}`);
          }
        });
      }
    } else {
      router.push(
        `https://www.google.com/maps?q=${propertyDetails?.latitude},${propertyDetails?.longitude}`,
      );
    }
  };

  const videoLink = propertyDetails && propertyDetails.video_link;

  const videoId = videoLink
    ? videoLink.includes("youtu.be")
      ? videoLink.split("/").pop().split("?")[0]
      : (videoLink.split("v=")[1]?.split("&")[0] ?? null)
    : null;

  const backgroundImageUrl = videoId
    ? `https://img.youtube.com/vi/${videoId}/sddefault.jpg`
    : PlaceHolderImg;

  const handleNotInterested = async (e) => {
    e.preventDefault();
    try {
      const res = await api.interestedPropertyApi({
        property_id: propertyDetails?.id,
        type: "0",
      });
      if (!res?.error) {
        setInterested(false);
        toast.success(t(res?.message));
      }
    } catch (error) {
      toast.error(t(error?.message));
      console.error("Error while toggling interested property:", error);
    }
  };

  const handleInterested = async (e) => {
    e.preventDefault();
    if (userCurrentId) {
      try {
        const res = await api.interestedPropertyApi({
          property_id: propertyDetails?.id,
          type: "1",
        });
        if (!res?.error) {
          setInterested(true);
          toast.success(t(res?.message));
          trackEvent(
            'generate_lead',
            { lead_source: 'interested', item_id: propertyDetails?.id },
            { clarity: true }
          );
        }
      } catch (error) {
        toast.error(t(error?.message));
        console.error("Error while toggling interested property:", error);
      }
    } else {
      Swal.fire({
        title: t("plzLogFirstIntrest"),
        icon: "warning",
        allowOutsideClick: true,
        showCancelButton: false,
        customClass: {
          confirmButton: "Swal-confirm-buttons",
          cancelButton: "Swal-cancel-buttons",
        },
        confirmButtonText: t("ok"),
      }).then((result) => {
        if (result.isConfirmed) {
          setShowLoginModal(true);
        }
      });
    }
  };

  const handleRemoveFavourite = async (e) => {
    e.preventDefault();
    if (!userCurrentId) return;

    try {
      const res = await api.addFavouritePropertyApi({
        property_id: propertyDetails?.id,
        type: "0",
      });
      if (!res?.error) {
        setIsFavourite(false);
        toast.success(t(res?.message));
      } else {
        toast.error(t(res?.message));
      }
    } catch (error) {
      toast.error(t(error?.message));
      console.error("Error while removing favourite property:", error);
    }
  };

  const handleAddFavourite = async (e) => {
    e.preventDefault();
    if (userCurrentId) {
      try {
        const res = await api.addFavouritePropertyApi({
          property_id: propertyDetails?.id,
          type: "1",
        });
        if (!res?.error) {
          setIsFavourite(true);
          toast.success(t(res?.message));
        } else {
          toast.error(t(res?.message));
        }
      } catch (error) {
        toast.error(t(error?.message));
        console.error("Error while adding favourite property:", error);
      }
    } else {
      Swal.fire({
        title: t("plzLogFirst"),
        icon: "warning",
        allowOutsideClick: true,
        showCancelButton: false,
        customClass: {
          confirmButton: "Swal-confirm-buttons",
          cancelButton: "Swal-cancel-buttons",
        },
        confirmButtonText: t("ok"),
      }).then((result) => {
        if (result.isConfirmed) {
          setShowLoginModal(true);
        }
      });
    }
  };

  const handleReportProperty = (e) => {
    e.preventDefault();
    if (userCurrentId) {
      setIsReportModal(true);
    } else {
      Swal.fire({
        title: t("plzLogFirsttoAccess"),
        icon: "warning",
        allowOutsideClick: true,
        showCancelButton: false,
        customClass: {
          confirmButton: "Swal-confirm-buttons",
          cancelButton: "Swal-cancel-buttons",
        },
        confirmButtonText: t("ok"),
      }).then((result) => {
        if (result.isConfirmed) {
          setShowLoginModal(true);
        }
      });
    }
  };

  const handleChat = (e) => {
    e.preventDefault();
    if (userCurrentId) {
      const searchParams = new URLSearchParams();
      searchParams.set("propertyId", propertyDetails?.id);
      searchParams.set("userId", propertyDetails?.added_by);
      // Same owner-vs-agent field split OwnerDetailsCard.jsx reads for this same propertyDetails object —
      // agent listings carry contact info under agent_profile, plain user listings carry it flat.
      const isAgentOwner = propertyDetails?.role_context === "agent";
      const ownerAgentProfile = propertyDetails?.agent_profile;
      const isOwnerAdmin = Boolean(propertyDetails?.is_admin);
      const phoneNumber = isAgentOwner
        ? (ownerAgentProfile?.agent_mobile && ownerAgentProfile.agent_mobile !== "null" && ownerAgentProfile?.agent_country_code
          ? `${ownerAgentProfile.agent_country_code}${ownerAgentProfile.agent_mobile}`
          : "")
        : (propertyDetails?.mobile && propertyDetails.mobile !== "null" ? propertyDetails.mobile : "");
      const data = {
        property_id: propertyDetails?.id,
        property_slug_id: propertyDetails?.slug_id,
        user_id: propertyDetails?.added_by,
        title: propertyDetails?.title,
        title_image: propertyDetails?.title_image,
        name: propertyDetails?.customer_name,
        profile: propertyDetails?.profile,
        is_blocked_by_me: propertyDetails?.is_blocked_by_me,
        is_blocked_by_user: propertyDetails?.is_blocked_by_user,
        is_admin: isOwnerAdmin,
        receiver_role_context: isOwnerAdmin ? "admin" : isAgentOwner ? "agent" : "user",
        is_appointment_available: Boolean(propertyDetails?.is_appointment_available),
        phone_number: phoneNumber,
        date: new Date().toISOString(),
      };
      dispatch(setCacheChat(data));
      router.push(`/user/chat?${searchParams.toString()}&lang=${lang}`);
    } else {
      Swal.fire({
        title: t("plzLogFirsttoAccess"),
        icon: "warning",
        allowOutsideClick: true,
        showCancelButton: false,
        customClass: {
          confirmButton: "Swal-confirm-buttons",
          cancelButton: "Swal-cancel-buttons",
        },
        confirmButtonText: t("ok"),
      }).then((result) => {
        if (result.isConfirmed) {
          setShowLoginModal(true);
        }
      });
      setShowChat(true);
    }
  };

  const handleCheckPremiumUserAgent = (e) => {
    e.preventDefault();
    router.push(
      `/agent-details/${propertyDetails?.customer_slug_id}?lang=${lang}`,
    );
  };

  const galleryPhotos = propertyDetails?.gallery;

  const checkPremiumProperty = () => {
    if (isPremiumProperty && isPremiumUser === false) {
      Swal.fire({
        title: t("oops"),
        text: t("premiumPropertiesLimitOrPackageNotAvailable"),
        icon: "warning",
        // The page behind this is only blurred, so the confirm button must be the single way
        // out — Escape used to dismiss it and leave the blurred content sitting there.
        allowOutsideClick: false,
        allowEscapeKey: false,
        showCancelButton: false,
        confirmButtonText: t("ok"),
        customClass: {
          confirmButton: "Swal-confirm-buttons",
          cancelButton: "Swal-cancel-buttons",
        },
      }).then((result) => {
        if (result.isConfirmed) {
          router.push(`/subscription-plan?lang=${lang}`);
        }
      });
    }
  };

  useEffect(() => {
    if (!isPremiumProperty) return; // only check for premium properties

    const runPremiumCheck = async () => {
      const hasAccess = await checkPackageAvailable(PackageTypes.PREMIUM_PROPERTIES);
      setIsPremiumUser(hasAccess);
    };

    runPremiumCheck();
  }, [isPremiumProperty]);

  useEffect(() => {
    // Only fire once the API has responded (isPremiumUser is no longer null)
    if (isPremiumProperty && isPremiumUser !== null) {
      checkPremiumProperty();
    }
  }, [isPremiumProperty, isPremiumUser]);


  const handleNextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };
  const handleBookStepPrev = () => {
    if (currentStep >= 2) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleBookingStep = (step) => {
    if (step === 1) {
      return;
    } else {
      setCurrentStep(step);
    }
  }

  const detailsAdBanner = useQuery(propertyDetailAdBannersQueryDef({ activeCountryId: queryCountryId }));


  const aboveBreadcrumbAdBanner = detailsAdBanner?.data?.find(banner => banner?.placement === 'above_breadcrumb');
  const belowMortgageAdBanner = detailsAdBanner?.data?.find(banner => banner?.placement === 'sidebar_below_mortgage_loan_calculator');
  const aboveSimilarPropertiesAdBanner = detailsAdBanner?.data?.find(banner => banner?.placement === 'above_footer');

  // Show skeleton while loading
  if (isLoading) {
    return <PropertyDetailSkeleton />;
  }

  if (!isLoading && !isPropertyFound) {
    return (<NoDataFound />);
  }

  return (
    <section className={`${isPremiumProperty && !isPremiumUser ? "blur-md" : ""}`}>
      <div className="bg-background">
        <div className="container mx-auto px-3">
          {aboveBreadcrumbAdBanner && (
            <div className="pt-12"
              onClick={() => {
                if (aboveBreadcrumbAdBanner?.external_link_url) {
                  window.open(aboveBreadcrumbAdBanner?.external_link_url, '_blank');
                } else if (aboveBreadcrumbAdBanner?.property?.slug_id) {
                  router.push(`/property-details/${aboveBreadcrumbAdBanner?.property?.slug_id}/?lang=${lang}`);
                }
              }}
            >
              <ImageWithPlaceholder
                src={aboveBreadcrumbAdBanner?.image}
                alt="Ad Banner"
                width={1920}
                height={350}
                className={`w-full aspect-[1920/350] object-cover rounded-lg lg:rounded-2xl ${aboveBreadcrumbAdBanner?.external_link_url || aboveBreadcrumbAdBanner?.property?.slug_id ? 'cursor-pointer' : ''}`}
              />
            </div>
          )}
          {/* Main Content */}
          <NewBreadcrumb
            items={[
              {
                label: t("propertyDetails"),
                href: `/property-details/${propertyDetails?.slug_id}`,
                disable: true
              },
              {
                label: capitalizeFirstLetter(propertyDetails?.title),
                href: `/property-details/${propertyDetails?.slug_id}`,
              },
            ]}
            layout="reverse"
            showLike={true}
            setIsShareModalOpen={setIsShareModalOpen}
            handleInterested={handleAddFavourite}
            handleNotInterested={handleRemoveFavourite}
            interested={isFavourite}
          />
        </div>
      </div>
      <div className="bg-background">
        <div className="container mx-auto px-3 pb-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,25%)] lg:gap-8">
            <div className="min-w-0">
              {/* Property Info Banner */}
              {propertyDetails && <PropertyInfoBanner property={propertyDetails} />}
              <div className="grid grid-cols-12 items-center justify-center gap-3">
                <div className="col-span-12">
                  {/* Property Gallery */}
                  {galleryPhotos && (
                    <PropertyGallery
                      galleryPhotos={galleryPhotos}
                      titleImage={propertyDetails?.title_image}
                      blurDataURL={propertyDetails?.low_quality_title_image}
                      PlaceholderImage={PlaceHolderImg}
                      onImageClick={openLightbox}
                      videoLink={propertyDetails?.video_link}
                      videoType={propertyDetails?.video_type}
                    />
                  )}
                </div>
              </div>
              <DetailNavigation data={propertyDetails} />
              <div id="detail-overview" className="scroll-mt-28">
              {/* About Property */}
              {propertyDetails && propertyDetails?.description && (
                <AboutProperty description={propertyDetails?.translated_description || propertyDetails?.description} />
              )}

              </div>
              <div id="detail-amenities" className="scroll-mt-28">
              {/* Features & Amenities */}
              <FeaturesAmenities
                data={propertyDetails}
                DistanceSymbol={DistanceSymbol}
                themeEnabled={webSettings?.svg_clr === "1"}
              />
              </div>
              <div id="detail-location" className="scroll-mt-28" />
              {/* Property Address */}
              {propertyDetails &&
                propertyDetails?.latitude &&
                propertyDetails?.longitude && (
                  <PropertyAddress
                    latitude={propertyDetails?.latitude}
                    longitude={propertyDetails?.longitude}
                    handleShowMap={handleShowMap}
                    handleOpenGoogleMap={handleOpenGoogleMap}
                    isPremiumProperty={isPremiumProperty}
                    isPremiumUser={isPremiumUser}
                    details={details}
                    showMap={showMap}
                    showExactLocation={showExactLocation}
                  />
                )}

              {/* 360° Virtual Tour & Video Walkthrough Showcase */}
              {(imageURL || propertyDetails?.virtual_tour_url || propertyDetails?.video_link) && (
                <div id="detail-tour" className="scroll-mt-28 bg-card border border-border shadow-card mb-6 flex flex-col rounded-2xl overflow-hidden">
                  <div className="text-foreground border-b border-border p-5 text-base font-bold md:text-xl flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10 text-brand dark:text-blue-400">
                        <Globe className="h-4 w-4" />
                      </span>
                      <span>{t("virtualTour") || "Virtual Tour & Video Walkthrough"}</span>
                    </div>
                    {propertyDetails?.virtual_tour_url && (
                      <span className="text-xs bg-brand/10 text-brand dark:text-blue-300 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                        360° Interactive
                      </span>
                    )}
                  </div>
                  <div className="p-5 flex flex-col gap-4">
                    {/* Interactive 360 Virtual Tour (Matterport, Kuula, or direct embed) */}
                    {propertyDetails?.virtual_tour_url || imageURL ? (
                      <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-inner bg-slate-900 flex flex-col items-center justify-center p-6 text-center group cursor-pointer" onClick={() => setShowPanoramaModal(true)}>
                        <div className="absolute inset-0 bg-cover bg-center opacity-45 group-hover:scale-105 transition duration-500" style={{ backgroundImage: `url(${imageURL || propertyDetails?.image})` }}></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/45 to-black/30"></div>
                        <div className="relative z-10 flex flex-col items-center space-y-3">
                          <div className="w-14 h-14 rounded-full bg-brand text-white flex items-center justify-center shadow-lg ring-4 ring-white/20 group-hover:bg-brand-dark transition">
                            <Globe className="h-6 w-6" />
                          </div>
                          <h4 className="text-white font-bold text-lg md:text-xl">Launch 360° Immersive Virtual Tour</h4>
                          <p className="text-xs text-slate-200 max-w-md">Explore room-by-room walkthroughs and 360-degree interactive panoramas in high definition.</p>
                          <button className="mt-2 px-5 py-2.5 bg-white text-slate-900 font-semibold text-xs rounded-xl shadow hover:bg-blue-50 transition">
                            Open 360° Explorer
                          </button>
                        </div>
                      </div>
                    ) : null}

                    {/* HD Video Walkthrough */}
                    {propertyDetails?.video_link && (
                      <div className="mt-2">
                        <Video
                          bgImageUrl={backgroundImageUrl}
                          videoLink={propertyDetails?.video_link}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 1. Core Listing-Type Specs (PG / Co-Living, Commercial ROI, Dukan Specs) */}
              {propertyDetails && (
                <div className="mb-6 space-y-6">
                  <PgAndCommercialRoiCard
                    propertyId={propertyDetails?.id}
                    propertyType={propertyDetails?.category?.category || 'RESIDENTIAL'}
                    pgSummary={propertyDetails?.pg_summary}
                    preLeasedBadge={propertyDetails?.pre_leased_roi_badge}
                    isPgListingType={Boolean(
                      propertyDetails?.listing_type?.enable_pg_inventory ||
                      String(propertyDetails?.listing_type?.slug || '').toLowerCase() === 'pg'
                    )}
                    canEdit={Boolean(userCurrentId && Number(userCurrentId) === Number(propertyDetails?.added_by))}
                  />
                  {(propertyDetails?.shutter_width_ft || propertyDetails?.commercial_dukan_specs) && (
                    <CommercialDukanSpecsCard specs={propertyDetails?.commercial_dukan_specs || propertyDetails} />
                  )}
                </div>
              )}

              {/* 2. Room Gallery & Floor Plans */}
              {propertyDetails && (
                <div className="mb-6 space-y-6">
                  <RoomCategorizedPhotoGallery
                    propertyId={propertyDetails?.id}
                    initialPhotos={propertyDetails?.gallery || []}
                  />
                  <PropertyFloorPlanTabs property={propertyDetails} />
                </div>
              )}

              {/* 3. Primary Conversion & Actions (Schedule Tour, Quick Actions, Brochure, Documents) */}
              {propertyDetails && (
                <div className="mb-6 space-y-6">
                  {/* Houzez-Parity Schedule a Tour Widget */}
                  <div className="rounded-2xl border border-brand/25 bg-brand/5 p-4 sm:p-5 text-foreground shadow-soft-xs">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <span className="inline-block rounded-full bg-brand/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand dark:text-blue-300">
                          Tour This Property
                        </span>
                        <h4 className="text-sm font-bold text-foreground mt-1">Schedule an In-Person or Live Video Walkthrough</h4>
                        <p className="text-xs text-muted-foreground">Request an appointment for this property.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!userData) {
                            showLoginSwal("oops", "plzLoginFirstToBook", () => setShowLoginModal(true), t);
                            return;
                          }
                          setCurrentStep(2);
                          setShowAppointmentModal(true);
                        }}
                        className="rounded-xl bg-brand px-4 py-2.5 text-xs font-semibold text-white shadow-soft-xs hover:bg-brand-dark transition inline-flex items-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>Schedule Showing</span>
                      </button>
                    </div>
                  </div>

                  <PropertyProptechActionBar
                    propertyId={propertyDetails?.id}
                    askingPrice={propertyDetails?.price}
                    latitude={propertyDetails?.latitude}
                    longitude={propertyDetails?.longitude}
                    propertyTitle={propertyDetails?.title}
                  />

                  {isModuleVisible('brochure', Boolean(userCurrentId)) && (
                    <PropertyBrochureDownloadCard
                      propertyId={propertyDetails?.id}
                      propertyTitle={propertyDetails?.title}
                    />
                  )}
                </div>
              )}

              {propertyDetails &&
                propertyDetails?.documents &&
                propertyDetails.documents.length > 0 && (
                  <FileAttachments
                    files={propertyDetails.documents}
                    projectCategory={propertyDetails.category?.category}
                    isProperty={true}
                  />
                )}

              {/* 4. Price, Valuation & Financing */}
              {propertyDetails && (
                <div id="detail-financials" className="scroll-mt-28 mt-6 mb-6 space-y-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <BuyAbilityBadge propertyPrice={propertyDetails?.price} />
                  </div>
                  {isModuleVisible('avm', Boolean(userCurrentId)) && (
                    <PropertyValuationCard
                      propertyId={propertyDetails?.id}
                      askingPrice={propertyDetails?.price}
                      city={propertyDetails?.city}
                    />
                  )}
                  {isModuleVisible('jantri', Boolean(userCurrentId)) && (
                    <JantriVsMarketRateCard
                      propertyId={propertyDetails?.id}
                      state={propertyDetails?.state || ''}
                      city={propertyDetails?.city || ''}
                      locality={propertyDetails?.area || propertyDetails?.society || 'City Center'}
                      askingPrice={propertyDetails?.price ?? 0}
                      areaSqft={propertyDetails?.carpet_area || propertyDetails?.super_builtup_area || 1200}
                    />
                  )}
                  <PropertyStampDutyCalculator
                    propertyPrice={propertyDetails?.price}
                    state={propertyDetails?.state || 'Gujarat'}
                  />
                  {isModuleVisible('apf_banks', Boolean(userCurrentId)) && (
                    <BankApprovalBadges
                      propertyValue={propertyDetails?.price}
                    />
                  )}
                </div>
              )}

              {/* 5. Neighborhood, Commute, Livability & Energy Insights */}
              {propertyDetails && (
                <div className="mb-6 space-y-6">
                  <NeighborhoodCommuteCard
                    propertyId={propertyDetails?.id}
                    city={propertyDetails?.city || ''}
                    locality={propertyDetails?.area || propertyDetails?.society || 'City Center'}
                    latitude={propertyDetails?.latitude}
                    longitude={propertyDetails?.longitude}
                  />
                  {isModuleVisible('livability', Boolean(userCurrentId)) && (
                    <PropertyLivabilityCard propertyId={propertyDetails?.id} />
                  )}
                  {isModuleVisible('energy_solar', Boolean(userCurrentId)) && (
                    <LocationEnergyDetailsCard
                      latitude={propertyDetails?.latitude}
                      longitude={propertyDetails?.longitude}
                      city={propertyDetails?.city}
                      state={propertyDetails?.state}
                      country={propertyDetails?.country}
                      areaSqft={propertyDetails?.carpet_area || propertyDetails?.super_builtup_area || 1200}
                      entityType="property"
                    />
                  )}
                </div>
              )}

              {/* 6. Project Timeline & Land / Legal Verification */}
              {(propertyDetails?.project_id || propertyDetails?.construction_milestones) && (
                <div className="mb-6">
                  <ConstructionTimeline projectId={propertyDetails.project_id} stages={propertyDetails.construction_milestones} />
                </div>
              )}

              {propertyDetails && isModuleVisible('land_legal', Boolean(userCurrentId)) && (
                <div className="mb-6">
                  <LandLegalSpecificationCard
                    legalData={propertyDetails?.land_legal_data}
                    totalPrice={propertyDetails?.price || 0}
                    baseSqft={propertyDetails?.carpet_area || propertyDetails?.super_builtup_area || 1200}
                  />
                </div>
              )}

              {/* 7. Social Proof & Contextual Marketplace */}
              {propertyDetails && (
                <div id="detail-reviews" className="scroll-mt-28 mb-6 space-y-6">
                  {isModuleVisible('reviews', Boolean(userCurrentId)) && (
                    <PropertyReviewsSection propertyId={propertyDetails?.id} propertyTitle={propertyDetails?.title} />
                  )}
                  <ContextualIntelligenceMarketplaceSection
                    entityType="property"
                    entityId={propertyDetails?.id}
                    title={propertyDetails?.title}
                    city={propertyDetails?.city}
                    state={propertyDetails?.state}
                    locality={propertyDetails?.area || propertyDetails?.society}
                    category={propertyDetails?.category?.category || propertyDetails?.property_type}
                    reraNumber={propertyDetails?.rera_number}
                  />
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="min-w-0 self-start lg:sticky lg:top-24">
              {/* Property Owner */}
              {propertyDetails && (
                <OwnerDetailsCard
                  ownerData={propertyDetails}
                  showChat={showChat}
                  userCurrentId={userCurrentId}
                  interested={interested}
                  isReported={isReported}
                  handleInterested={handleInterested}
                  handleNotInterested={handleNotInterested}
                  isMessagingSupported={isMessagingSupported}
                  notificationPermissionGranted={notificationPermissionGranted}
                  handleChat={handleChat}
                  handleReportProperty={handleReportModal}
                  placeholderImage={PlaceHolderImg}
                  handleCheckPremiumUserAgent={handleCheckPremiumUserAgent}
                  setShowAppointmentModal={setShowAppointmentModal}
                />
              )}

              {/* Square29 Indian Marketplace & Diligence Action Hub */}
              <div className="mb-6 rounded-2xl bg-card p-4 shadow-card border border-border">
                <div className="flex items-center gap-2.5 mb-3 pb-2.5 border-b border-border">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-xs shrink-0">
                    ✓
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-foreground leading-tight">
                      {t("Marketplace & Diligence Hub")}
                    </h4>
                    <p className="text-[11px] text-muted-foreground">
                      {t("Verified RERA, Escrow & Title Diligence")}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  {/* Token Deposit / Escrow Booking Button */}
                  <button
                    type="button"
                    onClick={() => {
                      if (!userData) {
                        showLoginSwal("oops", "plzLoginFirstToBook", () => setShowLoginModal(true), t);
                        return;
                      }
                      setIsTokenModalOpen(true);
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-sm shadow-soft-xs hover:from-emerald-700 hover:to-teal-700 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex items-center gap-3 text-start">
                      <span className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                        <CreditCard className="w-4 h-4 text-white" />
                      </span>
                      <div>
                        <div className="leading-tight font-bold text-xs sm:text-sm">{t("Book with Token Deposit")}</div>
                        <div className="text-[11px] text-emerald-100 font-normal">{t("Escrow-Tracked Token Booking")}</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold bg-white/20 px-2 py-0.5 rounded-md shrink-0">₹21,000+</span>
                  </button>

                  {/* Document Vault Button */}
                  <button
                    type="button"
                    onClick={() => setIsVaultModalOpen(true)}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-background border border-border text-foreground font-medium text-sm hover:bg-accent/50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex items-center gap-3 text-start">
                      <span className="w-9 h-9 rounded-lg bg-muted text-foreground flex items-center justify-center shrink-0">
                        <Lock className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="leading-tight font-semibold text-foreground text-xs sm:text-sm">{t("Document Title Vault")}</div>
                        <div className="text-[11px] text-muted-foreground">{t("7/12 Satbara, Index II & Deeds")}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-primary font-semibold shrink-0">
                      Inspect <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </span>
                  </button>

                  {/* Financial Calculators Button */}
                  <button
                    type="button"
                    onClick={() => setIsCalcModalOpen(true)}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-background border border-border text-foreground font-medium text-sm hover:bg-accent/50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex items-center gap-3 text-start">
                      <span className="w-9 h-9 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                        <Calculator className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="leading-tight font-semibold text-foreground text-xs sm:text-sm">{t("EMI & Stamp Duty Calc")}</div>
                        <div className="text-[11px] text-muted-foreground">{t("State Circle Rates & Yield")}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 font-semibold shrink-0">
                      Calculate <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </span>
                  </button>

                  {/* Branded PDF Brochure & Dynamic QR */}
                  <div className="pt-1">
                    <PropertyBrochureButton propertyId={propertyDetails?.id} propertyTitle={propertyDetails?.title} />
                  </div>

                  {/* OTP Contact Unlock */}
                  <button
                    type="button"
                    onClick={() => setIsPhoneUnlockOpen(true)}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 font-medium text-sm hover:bg-emerald-500/15 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex items-center gap-3 text-start">
                      <span className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <Smartphone className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="leading-tight font-semibold text-xs sm:text-sm">{t("Reveal Seller Phone (OTP)")}</div>
                        <div className="text-[11px] text-emerald-600 dark:text-emerald-400">{t("Anti-Spam Verified Contact")}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0">
                      Unlock <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </span>
                  </button>

                  {/* Family Co-Shopping Room */}
                  <button
                    type="button"
                    onClick={() => setIsCoShoppingOpen(true)}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-purple-500/10 border border-purple-500/25 text-purple-700 dark:text-purple-300 font-medium text-sm hover:bg-purple-500/15 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex items-center gap-3 text-start">
                      <span className="w-9 h-9 rounded-lg bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="leading-tight font-semibold text-xs sm:text-sm">{t("Family Co-Shopping Room")}</div>
                        <div className="text-[11px] text-purple-600 dark:text-purple-400">{t("Vote & Share with Family")}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0">
                      Open <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </span>
                  </button>

                  {/* Sunday Multi-Property Tour Planner */}
                  <button
                    type="button"
                    onClick={() => setIsSundayTourOpen(true)}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-blue-500/10 border border-blue-500/25 text-blue-700 dark:text-blue-300 font-medium text-sm hover:bg-blue-500/15 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex items-center gap-3 text-start">
                      <span className="w-9 h-9 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                        <Map className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="leading-tight font-semibold text-xs sm:text-sm">{t("Sunday Tour Route Planner")}</div>
                        <div className="text-[11px] text-blue-600 dark:text-blue-400">{t("Optimized Visit Itinerary")}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0">
                      Plan <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </span>
                  </button>

                  {/* Crowd Hygiene Sold-Out Flag */}
                  <button
                    type="button"
                    onClick={() => setIsReportSoldOpen(true)}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-300 font-medium text-xs hover:bg-rose-500/15 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="inline-flex items-center gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                      {t("Report Sold Out / Wrong Info")}
                    </span>
                    <span className="font-semibold">Flag</span>
                  </button>
                </div>
              </div>

              {handleReportProperty &&
                userCurrentId !== propertyDetails?.added_by &&
                !isReported && showReport && (
                  <div className="bg-card border border-border shadow-card mb-7 flex flex-col justify-between gap-2 p-3 md:flex-row rounded-2xl">
                    <button
                      className="flex items-center gap-2.5 py-1.5 text-sm font-medium text-destructive"
                      onClick={handleReportProperty}
                    >
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-destructive/10 p-2">
                        <BiSolidErrorAlt className="h-6 w-6 text-destructive" />
                      </div>
                      <span className="text-foreground text-start text-sm font-medium">
                        {t("reportPropertyPlaceholder")}
                      </span>
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="border border-border bg-background hover:brandBg flex-1 rounded-xl px-3 py-2 text-center text-sm font-semibold text-foreground hover:text-white transition-colors"
                        onClick={handleReportProperty}
                      >
                        {t("yes")}
                      </button>
                      <button
                        type="button"
                        className="text-muted-foreground hover:text-foreground flex-1 rounded-xl px-3 py-2 text-center text-sm font-semibold transition-colors"
                        onClick={() => setShowReport(false)}>
                        {t("no")}
                      </button>
                    </div>
                  </div>
                )}

              {/* Mortgage Loan Calculator */}
              {(propertyDetails?.property_type === "sell" || propertyDetails?.property_type === 0 || propertyDetails?.property_type === "0" || propertyDetails?.propery_type === 0 || propertyDetails?.propery_type === "0" || !propertyDetails?.property_type) && (
                <MortgageLoanCalculator propertyDetails={propertyDetails}
                  showLoginModal={showLoginModal} setShowLoginModal={setShowLoginModal} />
              )}
              {belowMortgageAdBanner && (
                <div className="mt-6"
                  onClick={() => {
                    if (belowMortgageAdBanner?.external_link_url) {
                      window.open(belowMortgageAdBanner?.external_link_url, '_blank');
                    } else if (belowMortgageAdBanner?.property?.slug_id) {
                      router.push(`/property-details/${belowMortgageAdBanner?.property?.slug_id}/?lang=${lang}`);
                    }
                  }}
                >

                  <ImageWithPlaceholder
                    src={belowMortgageAdBanner?.image}
                    alt="Ad Banner"
                    width={387}
                    height={587}
                    className={`w-full aspect-[387/587] object-cover rounded-2xl ${belowMortgageAdBanner?.external_link_url || belowMortgageAdBanner?.property?.slug_id ? 'cursor-pointer' : ''}`}
                  />
                </div>
              )}
            </div>
          </div>
          {aboveSimilarPropertiesAdBanner && (
            <div className="mt-10 mb-4 lg:mb-8"
              onClick={() => {
                if (aboveSimilarPropertiesAdBanner?.external_link_url) {
                  window.open(aboveSimilarPropertiesAdBanner?.external_link_url, '_blank');
                } else if (aboveSimilarPropertiesAdBanner?.property?.slug_id) {
                  router.push(`/property-details/${aboveSimilarPropertiesAdBanner?.property?.slug_id}/?lang=${lang}`);
                }
              }}
            >
              <ImageWithPlaceholder
                src={aboveSimilarPropertiesAdBanner?.image}
                alt="Ad Below Breadcrumb"
                width={1920}
                height={350}
                className={`w-full aspect-[1920/350] object-cover rounded-lg lg:rounded-2xl ${aboveSimilarPropertiesAdBanner?.external_link_url || aboveSimilarPropertiesAdBanner?.property?.slug_id ? 'cursor-pointer' : ''}`}
              />
            </div>
          )}
        </div>
      </div>
      <div className="primaryBackgroundBg">
        <div className="container mx-auto px-3 py-8">

          {/* Similar Properties Section */}
          <SimilarPropertySlider
            data={similarProperties}
            isLoading={false}
            isUserProperty={false}
            currentPropertyId={propertyDetails?.id}
          />
        </div>
      </div>
      {isMobile && isShare && <MobileBottomSheet isShare={true} />}
      {isReportModal && (
        <ReportModal
          open={isReportModal}
          handleReportModal={handleReportModal}
          propertyId={propertyDetails?.id}
          setIsReported={setIsReported}
        />
      )}
      {showLoginModal && (
        <LoginModal
          showLogin={showLoginModal}
          setShowLogin={setShowLoginModal}
        />
      )}
      {/* Share Modal */}
      {isShareModalOpen && (
        <ShareDialog
          title={t("sharePropertyTitle")}
          pageUrl={currentUrl}
          open={isShareModalOpen}
          onOpenChange={setIsShareModalOpen}
          subtitle={t("sharePropertySubtitle")}
          slug={slug}
        />
      )}

      {/* LightBox Component */}
      <LightBox
        photos={propertyDetails?.gallery || []}
        viewerIsOpen={viewerIsOpen}
        currentImage={currentImage}
        onClose={() => setViewerIsOpen(false)}
        title_image={propertyDetails?.title_image}
        setCurrentImage={setCurrentImage}
      />

      {showAppointmentModal && (
        <AppointmentScheduleModal
          isOpen={showAppointmentModal}
          handlePrev={handleBookStepPrev}
          onClose={() => setShowAppointmentModal(false)}
          selectedProperty={propertyDetails}
          userData={userData}
          currentStep={currentStep}
          totalSteps={3}
          onContinue={handleNextStep}
          handleBookingStep={handleBookingStep}
          isBookingFromProperty={true}
        />
      )}

      {/* Token Deposit / Escrow Booking Modal */}
      {isTokenModalOpen && (
        <TokenDepositModal
          isOpen={isTokenModalOpen}
          onClose={() => setIsTokenModalOpen(false)}
          property={propertyDetails}
          onDepositConfirmed={(data) => {
            toast.success(t("Token deposit initiated successfully via Escrow!"));
            setIsTokenModalOpen(false);
          }}
        />
      )}

      {/* Document Title Vault Modal */}
      {isVaultModalOpen && (
        <DocumentVaultModal
          isOpen={isVaultModalOpen}
          onClose={() => setIsVaultModalOpen(false)}
          propertyId={propertyDetails?.id}
          initialDocuments={propertyDetails?.documents || []}
        />
      )}

      {/* Indian Financial & Tax Calculators Suite Modal */}
      {isCalcModalOpen && (
        <FinancialCalculatorsModal
          isOpen={isCalcModalOpen}
          onClose={() => setIsCalcModalOpen(false)}
          propertyPrice={propertyDetails?.price ?? 0}
        />
      )}

      {/* OTP Contact Unlock Modal */}
      {isPhoneUnlockOpen && (
        <PhoneUnlockModal
          isOpen={isPhoneUnlockOpen}
          onClose={() => setIsPhoneUnlockOpen(false)}
          propertyId={propertyDetails?.id}
          propertyTitle={propertyDetails?.title}
          sellerName={propertyDetails?.customer?.name || "Verified Seller"}
        />
      )}

      {/* Family Co-Shopping Workspace Modal */}
      {isCoShoppingOpen && (
        <FamilyCoShoppingRoomModal
          isOpen={isCoShoppingOpen}
          onClose={() => setIsCoShoppingOpen(false)}
          roomId={1}
        />
      )}

      {/* 360 Panorama Modal */}
      {showPanoramaModal && (
        <PanoramaViewerModal
          isOpen={showPanoramaModal}
          onClose={() => setShowPanoramaModal(false)}
          panoramaUrl={imageURL || propertyDetails?.virtual_tour_url}
          title={propertyDetails?.title}
        />
      )}

      {/* Sunday Tour Planner Modal */}
      {isSundayTourOpen && (
        <SundayTourPlannerModal
          isOpen={isSundayTourOpen}
          onClose={() => setIsSundayTourOpen(false)}
          selectedProperties={propertyDetails ? [propertyDetails, ...(similarProperties || []).slice(0, 2)] : []}
        />
      )}

      {/* Report Sold / Listing Hygiene Modal */}
      {isReportSoldOpen && (
        <ReportListingSoldModal
          isOpen={isReportSoldOpen}
          onClose={() => setIsReportSoldOpen(false)}
          propertyId={propertyDetails?.id}
          propertyTitle={propertyDetails?.title}
          buyerId={userCurrentId || 1}
        />
      )}
    </section>
  );
};

export default PropertyDetails;
