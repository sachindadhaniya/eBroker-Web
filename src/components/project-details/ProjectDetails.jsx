"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import ProjectDetailsSkeleton from "../skeletons/project-skeletons/ProjectDetailsSkeleton";
import NoDataFound from "../no-data-found/NoDataFound";
import { useTranslation } from "../context/TranslationContext";
import toast from "react-hot-toast";
import OwnerDetailsCard from "../owner-details-card/OwnerDetailsCard";
import PropertyAddress from "../property-detail/PropertyAddress";
import FeaturesAmenities from "../property-detail/FeatureAmenities";
import DetailNavigation from "../property-detail/DetailNavigation";
import AboutProperty from "../property-detail/AboutProperty";
import { useSelector } from "react-redux";
import { getApiHost } from "@/utils/apiBase";
import FloorAccordion from "../reusable-components/FloorAccordion";
import FileAttachments from "./FileAttachments";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import ShareDialog from "../reusable-components/ShareDialog";
import ProjectInfoBanner from "./ProjectInfoBanner";
import ProjectGallery from "../property-detail/PropertyGallery";
import HomeNewSectionTwo from "../homepagesections/HomeNewSectionTwo";
import { capitalizeFirstLetter } from "@/utils/helperFunction";
import LightBox from "../property-detail/LightBox";
import { useIsMobile } from "@/hooks/use-mobile";
import MobileBottomSheet from "../mobile-bottom-sheet/MobileBottomSheet";
import Swal from "sweetalert2";
import { checkPackageAvailable } from "@/utils/checkPackages/checkPackage";
import { PackageTypes } from "@/utils/checkPackages/packageTypes";
import dynamic from "next/dynamic";
import { ShieldCheck, Download, Calendar, MessageSquare, Building2, CreditCard } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { projectDetailQueryDef } from "@/lib/projectDetailQueries";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import { trackEvent } from "@/utils/analytics";
import { useAuthStatus } from "@/hooks/useAuthStatus";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { useIntelligenceConfig } from "@/hooks/useIntelligenceConfig";

const LocationEnergyDetailsCard = dynamic(() => import("@/components/energy/LocationEnergyDetailsCard"), { ssr: false });

const FloorPlanViewer = dynamic(() => import("../builder/FloorPlanViewer"), { ssr: false });
const UnitMatrixGrid = dynamic(() => import("../builder/UnitMatrixGrid"), { ssr: false });
const ConstructionTimeline = dynamic(() => import("../builder/ConstructionTimeline"), { ssr: false });
const BankApprovalBadges = dynamic(() => import("../builder/BankApprovalBadges"), { ssr: false });
const TokenDepositModal = dynamic(() => import("../builder/TokenDepositModal"), { ssr: false });
const PropertyStampDutyCalculator = dynamic(() => import("../calculator/PropertyStampDutyCalculator"), { ssr: false });
const PropertyBrochureButton = dynamic(() => import("../brochure/PropertyBrochureButton"), { ssr: false });
const PropertyFloorPlanTabs = dynamic(() => import("../property-detail/PropertyFloorPlanTabs"), { ssr: false });
const GroupBuyPoolCard = dynamic(() => import("../portal/GroupBuyPoolCard"), { ssr: false });
const SiteVisitGatePassModal = dynamic(() => import("../builder/SiteVisitGatePassModal"), { ssr: false });
const HoardingQrGeneratorCard = dynamic(() => import("../marketing/HoardingQrGeneratorCard"), { ssr: false });
const TowerStackInventoryMatrix = dynamic(() => import("../builder/TowerStackInventoryMatrix"), { ssr: false });
const SiteVisitSchedulerModal = dynamic(() => import("../crm/SiteVisitSchedulerModal"), { ssr: false });
const JantriVsMarketRateCard = dynamic(() => import("../property-detail/JantriVsMarketRateCard"), { ssr: false });
const NeighborhoodCommuteCard = dynamic(() => import("../property-detail/NeighborhoodCommuteCard"), { ssr: false });
const ContextualIntelligenceMarketplaceSection = dynamic(() => import("../intelligence/ContextualIntelligenceMarketplaceSection"), { ssr: false });

const ProjectDetails = () => {
  const router = useRouter();
  const { slug, lang } = router.query;
  const t = useTranslation();
  const language = useActiveLocale();
  const { isModuleVisible } = useIntelligenceConfig();
  const activeCountryId = useSelector((state) => state.CountrySettings?.active_country?.id);
  const projectDetailQuery = useQuery(projectDetailQueryDef(slug, language));
  const [projectDetails, setProjectDetails] = useState(() => projectDetailQuery.data?.data || null);
  const [loading, setLoading] = useState(() => !projectDetailQuery.data);
  const [error, setError] = useState(null);
  const [similarProjects, setSimilarProjects] = useState(() => projectDetailQuery.data?.similar_projects || []);
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  const [isGatePassModalOpen, setIsGatePassModalOpen] = useState(false);
  const [isVisitSchedulerOpen, setIsVisitSchedulerOpen] = useState(false);
  const [selectedUnitForDeposit, setSelectedUnitForDeposit] = useState(null);
  const [matrixTowers, setMatrixTowers] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [interested, setInterested] = useState(false);
  const [isReported, setIsReported] = useState(false);
  const [isMessagingSupported, setIsMessagingSupported] = useState(false);
  const [notificationPermissionGranted, setNotificationPermissionGranted] =
    useState(false);
  const [imageURL, setImageURL] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [showThumbnail, setShowThumbnail] = useState(false);
  const [manualPause, setManualPause] = useState(false);
  const [seekPosition, setSeekPosition] = useState(0);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  // Lightbox states
  const [viewerIsOpen, setViewerIsOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const webBaseUrl =
    process.env.NEXT_PUBLIC_WEB_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  const currentUrl = `${webBaseUrl}/project-details/${slug}?share=true&lang=${lang}`;
  const isMobile = useIsMobile();
  const isShare = router?.query?.share === "true";

  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector((state) => state.WebSetting?.data);
  const webSettings = webSettingsQuery.data || webSettingsFromRedux;
  const DistanceSymbol = webSettings?.distance_option;
  const PlaceHolderImg = webSettings?.web_placeholder_logo;

  const showExactLocation = webSettings?.show_exact_location === "1";

  const userCurrentId = useSelector((state) => state.User?.data?.id);
  const isPremiumProject = projectDetails?.is_premium;
  const [isPremiumProjectUser, setIsPremiumProjectUser] = useState(null);
  const trackedProjectIdRef = useRef(null);
  const hasMountedAuthRef = useRef(false);
  const isUserLoggedIn = useAuthStatus();

  // Function to open lightbox
  const openLightbox = (index) => {
    // The gallery underneath is only blurred, not removed — without this guard, clicking through
    // the blur still opened the real images in the lightbox, bypassing the premium gate entirely.
    if (isPremiumProject && !isPremiumProjectUser) {
      handleProjectDirectLinkHit();
      return;
    }
    setCurrentImage(index);
    setViewerIsOpen(true);
  };

  useEffect(() => {
    if (!projectDetailQuery.data) return;
    const response = projectDetailQuery.data;
    setLoading(false);
    if (response && !response.error) {
      setProjectDetails(response.data);
      setError(null);
      if (response.similar_projects && response.similar_projects.length > 0) {
        setSimilarProjects(response.similar_projects);
      }
      if (response.data?.id && trackedProjectIdRef.current !== response.data.id) {
        trackedProjectIdRef.current = response.data.id;
        trackEvent('view_item', {
          item_id: response.data.id,
          item_category: 'project',
          city: response.data?.city,
        });
      }
    } else {
      setError(response?.message || t("failedToFetchProjectDetails"));
      toast.error(t(response?.message) || t("failedToFetchProjectDetails"));
    }
  }, [projectDetailQuery.data]);

  // Silent refetch on login/logout so agent-scoped fields stay in sync
  useEffect(() => {
    if (!hasMountedAuthRef.current) {
      hasMountedAuthRef.current = true;
      return;
    }
    if (slug) {
      projectDetailQuery.refetch();
    }
  }, [isUserLoggedIn]);

  // Refetch when the active country changes so a project outside the newly active country is caught instead of silently keeping the previous country's data on screen.
  const hasMountedCountryRef = useRef(false);
  useEffect(() => {
    if (!hasMountedCountryRef.current) {
      hasMountedCountryRef.current = true;
      return;
    }
    if (slug) {
      projectDetailQuery.refetch();
    }
  }, [activeCountryId]);

  useEffect(() => {
    if (!projectDetailQuery.isError) return;
    setLoading(false);
    const message = projectDetailQuery.error?.message || t("somethingWentWrong");
    setError(message);
    toast.error(message);
  }, [projectDetailQuery.isError]);

  // Effects run on mount too, not just on dependency changes — skip the first run so this doesn't stomp the SSR-hydrated loading=false state the data-resync effect above just set; only genuine client-side slug navigation (after mount) should reset it.
  const isFirstSlugRender = useRef(true);
  useEffect(() => {
    if (isFirstSlugRender.current) {
      isFirstSlugRender.current = false;
      return;
    }
    // Skip if the new slug's query already resolved from cache in this same render (the
    // data-sync effect above already ran and cleared loading) — otherwise this clobbers it
    // back to true with no further data change left to clear it, sticking on the skeleton.
    if (!projectDetailQuery.data) {
      setLoading(true);
    }
    setError(null);
  }, [slug]);

  useEffect(() => {
    if (projectDetails && projectDetails?.three_d_image) {
      setImageURL(projectDetails?.three_d_image); // Set Panorama Image
    }
  }, [projectDetails]);

  useEffect(() => {
    const fetchMatrix = async () => {
      try {
        const projectId = projectDetails?.id || 1;
        const apiUrl = getApiHost();
        const res = await fetch(`${apiUrl}/api/v1/projects/${projectId}/matrix`);
        const json = await res.json();
        if (json && !json.error && json.data?.towers) {
          setMatrixTowers(json.data.towers);
        }
      } catch (err) {
        console.error("Error fetching project matrix:", err);
      }
    };

    if (projectDetails) {
      fetchMatrix();
    }
  }, [projectDetails?.id]);

  const handleUnitSelectForDeposit = (unit) => {
    setSelectedUnitForDeposit(unit);
    setIsTokenModalOpen(true);
  };

  useEffect(() => {
    if (!isPremiumProject) return; // only check for premium projects

    const runPremiumCheck = async () => {
      const hasAccess = await checkPackageAvailable(PackageTypes.PREMIUM_PROJECTS);
      setIsPremiumProjectUser(hasAccess);
    };

    runPremiumCheck();
  }, [isPremiumProject]);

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

  const videoLink = projectDetails && projectDetails.video_link;

  const videoId = videoLink
    ? videoLink.includes("youtu.be")
      ? videoLink.split("/").pop().split("?")[0]
      : (videoLink.split("v=")[1]?.split("&")[0] ?? null)
    : null;

  const backgroundImageUrl = videoId
    ? `https://img.youtube.com/vi/${videoId}/sddefault.jpg`
    : PlaceHolderImg;

  const handleShowMap = (e) => {
    e.preventDefault();
    setShowMap(true);
  };

  const handleCheckPremiumUserAgent = (e) => {
    e.preventDefault();
    router.push(
      `/agent-details/${projectDetails?.customer?.slug_id}?lang=${lang}`,
    );
  };

  const galleryPhotos = projectDetails?.gallary_images;
  // Property Address Details Section
  const details = [
    { label: t("societyApartment") && t("societyApartment") !== "societyApartment" ? t("societyApartment") : "Society/Apartment", value: projectDetails?.society },
    { label: t("areaLocality") && t("areaLocality") !== "areaLocality" ? t("areaLocality") : "Area/Locality", value: projectDetails?.area },
    { label: t("zipPinCode") && t("zipPinCode") !== "zipPinCode" ? t("zipPinCode") : "Zip/Pin Code", value: projectDetails?.pincode || projectDetails?.zip_code },
    { label: "Landmark", value: projectDetails?.landmark },
    { label: t("address"), value: projectDetails?.location },
    { label: t("country"), value: projectDetails?.country },
    { label: t("cityVillage") && t("cityVillage") !== "cityVillage" ? t("cityVillage") : "City/Village", value: projectDetails?.city },

    { label: t("state"), value: projectDetails?.state },
  ];



  const handleVideoReady = (state) => {
    setPlaying(state);
    setShowThumbnail(!state);
  };

  const handleSeek = (e) => {
    if (e && typeof e.playedSeconds === "number") {
      setSeekPosition(parseFloat(e.playedSeconds));
      // Avoid pausing the video when seeking
      if (!manualPause) {
        setPlaying(true);
      }
    }
  };
  const handleSeekEnd = () => {
    setShowThumbnail(false);
  };

  const handlePause = () => {
    setManualPause(true); // Manually pause the video
    setShowThumbnail(true); // Reset showThumbnail to true
  };
  const handleDownload = async (fileName) => {
    try {
      // Construct the file URL based on your backend or API
      const fileUrl = `${fileName}`;
      // Fetch the file data
      const response = await fetch(fileUrl);

      // Get the file data as a Blob
      const blob = await response.blob();

      // Create a URL for the Blob object
      const blobUrl = URL.createObjectURL(blob);

      // Create an anchor element
      const link = document.createElement("a");

      // Set the anchor's href attribute to the Blob URL
      link.href = blobUrl;

      // Specify the file name for the download
      link.setAttribute("download", fileName);

      // Append the anchor element to the body
      document.body.appendChild(link);

      // Trigger the download
      link.click();

      // Remove the anchor element from the body
      document.body.removeChild(link);

      // Revoke the Blob URL to release memory
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Error downloading file:", error);
    }
  };

  const handleOpenGoogleMap = () => {
    router.push(
      `https://www.google.com/maps?q=${projectDetails?.latitude},${projectDetails?.longitude}`,
    );
  };

  const handleProjectDirectLinkHit = () => {
    // This function can be used to track when the project direct link is hit
    if (isPremiumProject && isPremiumProjectUser === false) {
      Swal.fire({
        title: t("oops"),
        text: t("projectAccessLimitOrPackageNotAvailable"),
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
    // Only fire once the API has responded (isPremiumProjectUser is no longer null)
    if (slug && isPremiumProject && isPremiumProjectUser !== null) {
      handleProjectDirectLinkHit();
    }
  }, [slug, userCurrentId, isPremiumProjectUser]);

  // Show skeleton during loading
  if (loading) {
    return <ProjectDetailsSkeleton />;
  }

  // Show error state if there's an error or no data
  if (error || !projectDetails) {
    return (
      <div>
        <NewBreadcrumb
          items={[
            {
              label: projectDetails?.title,
              href: `/project-details/${slug}`,
            },
          ]}
        />
        <div className="container mx-auto px-2 py-10">
          <NoDataFound />
        </div>
      </div>
    );
  }
  // Render project details once loaded
  return (
    <section className={`${isPremiumProject && !isPremiumProjectUser ? "blur-md" : ""}`}>
      <div className="bg-background">
        <div className="container mx-auto px-3">
          {/* Main Content */}
          <NewBreadcrumb
            items={[
              {
                label: t("projectDetails"),
                href: `/project-details/${slug}`,
                disable: true
              },
              {
                label: capitalizeFirstLetter(projectDetails?.title),
                href: `/project-details/${slug}`,
              },
            ]}
            setIsShareModalOpen={setIsShareModalOpen}
            layout="reverse"
          />
        </div>
      </div>
      <div className="bg-background">
        <div className="container mx-auto px-3 pb-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,25%)] lg:gap-8">
            <div className="min-w-0">
              {/* Project Info Banner */}
              {projectDetails && (
                <ProjectInfoBanner projectDetails={projectDetails} />
              )}

              <div className="grid grid-cols-12 items-center justify-center gap-3">
                <div className="col-span-12">
                  {/* Property Gallery */}
                  {galleryPhotos && (
                    <ProjectGallery
                      galleryPhotos={galleryPhotos}
                      titleImage={projectDetails?.image}
                      PlaceholderImage={PlaceHolderImg}
                      blurDataURL={projectDetails?.low_quality_title_image}
                      isProject={true}
                      onImageClick={openLightbox}
                      videoLink={projectDetails?.video_link}
                      videoType={projectDetails?.video_type}
                    />
                  )}
                </div>
              </div>
              <DetailNavigation data={projectDetails} isProject />
              <div id="detail-overview" className="scroll-mt-28">
              {/* About Property */}
              {projectDetails && (projectDetails?.translated_description || projectDetails?.description) && (
                <AboutProperty description={projectDetails?.translated_description || projectDetails?.description} isProject={true} />
              )}

              </div>
              <div id="detail-amenities" className="scroll-mt-28">
              {/* Features & Amenities */}
              <FeaturesAmenities
                data={projectDetails}
                DistanceSymbol={DistanceSymbol}
              />
              </div>
              <div id="detail-plans" className="scroll-mt-28 mb-6 rounded-2xl border border-brand/15 bg-brand/[0.02] p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <h2 className="text-base font-bold text-foreground md:text-lg">Floor Plans &amp; Blueprints</h2>
                  <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand dark:text-blue-300">All Configurations</span>
                </div>
                {/* Floor Plans */}
                {projectDetails && projectDetails?.plans && (
                  <FloorAccordion plans={projectDetails?.plans} />
                )}

                {/* Architectural Multi-Level Floor Plans */}
                {projectDetails?.floor_plans && Array.isArray(projectDetails.floor_plans) && projectDetails.floor_plans.length > 0 && (
                  <div>
                    <PropertyFloorPlanTabs property={projectDetails} />
                  </div>
                )}
              </div>
              <div id="detail-financials" className="scroll-mt-28 space-y-6 mb-6">
              {/* Bank Pre-Approvals & Home Loan Desk */}
              {isModuleVisible('apf_banks', Boolean(userCurrentId)) && (
                <div>
                  <BankApprovalBadges
                    propertyValue={projectDetails?.price || projectDetails?.min_price}
                  />
                </div>
              )}

              {/* State-by-State Stamp Duty, Registration & Financial Calculator */}
              <div>
                <PropertyStampDutyCalculator
                  propertyPrice={projectDetails?.price ?? projectDetails?.min_price ?? 0}
                  state={projectDetails?.state || 'Gujarat'}
                />
              </div>
              </div>

              {/* Construction Status & Milestone Tracker (8 Indian Stages) */}
              <div className="mb-6">
                <ConstructionTimeline projectId={projectDetails?.id} />
              </div>

              {/* 4-Tier Structural Inventory Matrix (Towers, Floors, Units) */}
              <div id="detail-inventory" className="scroll-mt-28 mb-6 space-y-6 rounded-2xl border border-brand/15 bg-brand/[0.02] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <h2 className="text-base font-bold text-foreground md:text-lg">Live Tower &amp; Unit Inventory</h2>
                  <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand dark:text-blue-300">Towers &amp; Stacks</span>
                </div>
                <UnitMatrixGrid
                  towers={matrixTowers}
                  onUnitSelect={handleUnitSelectForDeposit}
                />
                {projectDetails?.id && (
                  <TowerStackInventoryMatrix projectId={projectDetails.id} />
                )}
                <GroupBuyPoolCard
                  pool={{
                    id: projectDetails?.id || 1,
                    pool_code: `GRP-${projectDetails?.id || 1}`,
                    title: `Group Buying Syndicate — ${projectDetails?.title || "Project Launch"}`,
                    description: "Join verified buyers to unlock builder volume discounts and priority allotment.",
                    target_members_count: 10,
                    current_members_count: 4,
                    discount_per_sqft: 250,
                    token_amount_per_member: 25000,
                    status: "OPEN",
                  }}
                />
                {projectDetails?.id && (
                  <HoardingQrGeneratorCard
                    projectId={projectDetails.id}
                    defaultTitle={`${projectDetails?.title || "Project"} Outdoor Campaign`}
                  />
                )}
              </div>

              {/* Interactive 3D Architectural Floor Plans & Cutaways */}
              <div className="mb-6">
                <FloorPlanViewer
                  onInquire={(plan) => {
                    setSelectedUnitForDeposit({ configuration: plan.name, carpet_area: plan.carpetAreaSqft });
                    setIsTokenModalOpen(true);
                  }}
                />
              </div>

              <div id="detail-location" className="scroll-mt-28" />
              {/* Property Address */}
              {projectDetails &&
                projectDetails?.latitude &&
                projectDetails?.longitude && (
                  <PropertyAddress
                    latitude={projectDetails?.latitude}
                    longitude={projectDetails?.longitude}
                    handleShowMap={handleShowMap}
                    handleOpenGoogleMap={handleOpenGoogleMap}
                    showMap={showMap}
                    details={details}
                    isProject={true}
                    showExactLocation={showExactLocation}
                  />
                )}

              {/* Location-Based Energy, Solar & Climate Insights */}
              {projectDetails && isModuleVisible('energy_solar', Boolean(userCurrentId)) && (
                <LocationEnergyDetailsCard
                  latitude={projectDetails?.latitude}
                  longitude={projectDetails?.longitude}
                  city={projectDetails?.city}
                  state={projectDetails?.state}
                  country={projectDetails?.country}
                  areaSqft={projectDetails?.total_area || 25000}
                  entityType="project"
                />
              )}

              {/* State Circle Rate / Jantri vs Market Benchmark */}
              {projectDetails &&
                isModuleVisible('jantri', Boolean(userCurrentId)) &&
                projectDetails?.city &&
                (projectDetails?.price || projectDetails?.min_price) &&
                (projectDetails?.total_area || projectDetails?.carpet_area) && (
                  <JantriVsMarketRateCard
                    state={projectDetails?.state || ''}
                    city={projectDetails?.city}
                    locality={projectDetails?.locality || projectDetails?.area || projectDetails?.address || ''}
                    askingPrice={projectDetails?.price || projectDetails?.min_price}
                    areaSqft={projectDetails?.total_area || projectDetails?.carpet_area}
                    propertyType={projectDetails?.type || 'RESIDENTIAL_FLAT'}
                  />
                )}

              {/* Neighborhood Commute & Infrastructure */}
              {projectDetails && (
                <NeighborhoodCommuteCard
                  city={projectDetails?.city || ''}
                  locality={projectDetails?.locality || projectDetails?.area || projectDetails?.address || ''}
                  latitude={projectDetails?.latitude}
                  longitude={projectDetails?.longitude}
                />
              )}

              {/* Contextual Intelligence & Marketplace */}
              {projectDetails && (
                <ContextualIntelligenceMarketplaceSection
                  entityType="project"
                  entityId={projectDetails?.id}
                  title={projectDetails?.title}
                  city={projectDetails?.city}
                  state={projectDetails?.state}
                  locality={projectDetails?.locality || projectDetails?.area}
                  category={projectDetails?.category?.category || projectDetails?.type}
                  reraNumber={projectDetails?.rera_number}
                />
              )}

              {/* 360degree Virtual Tour */}
              {imageURL ? (
                <div className="cardBg newBorder mb-6 flex flex-col overflow-hidden rounded-2xl border shadow-card">
                  <div className="blackTextColor border-b border-surface-border p-5 text-base font-bold md:text-xl">
                    {t("virtualTour")}
                  </div>
                  <div className="flex h-[500px] justify-center rounded p-5">
                    <div id="panorama"></div>
                  </div>
                </div>
              ) : null}

              {/* 360 Virtual Tour Embed */}
              {projectDetails?.virtual_tour_url && (
                <div className="cardBg newBorder mb-6 flex flex-col overflow-hidden rounded-2xl border shadow-card">
                  <div className="blackTextColor border-b border-surface-border p-5 text-base font-bold md:text-xl">
                    {t("virtualTour") || "360° Virtual Tour"}
                  </div>
                  <div className="relative w-full aspect-video p-4">
                    <iframe
                      src={projectDetails.virtual_tour_url}
                      title={projectDetails?.title || "360 Virtual Tour"}
                      className="w-full h-full rounded-xl border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; xr-spatial-tracking; fullscreen"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                </div>
              )}

              {/* Documents/Attachments */}
              {projectDetails &&
                projectDetails?.documents &&
                projectDetails.documents.length > 0 && (
                  <FileAttachments
                    files={projectDetails.documents}
                    projectCategory={projectDetails.category?.translated_name || projectDetails.category?.category}
                  />
                )}
            </div>

            {/* Sidebar */}
            <div className="min-w-0 self-start lg:sticky lg:top-24">
              {/* Property Owner */}
              {projectDetails && (
                <OwnerDetailsCard
                  ownerData={projectDetails}
                  showChat={showChat}
                  userCurrentId={userCurrentId}
                  interested={interested}
                  isReported={isReported}
                  isMessagingSupported={true}
                  notificationPermissionGranted={true}
                  placeholderImage={PlaceHolderImg}
                  handleCheckPremiumUserAgent={handleCheckPremiumUserAgent}
                  isProject={true}
                />
              )}

              {/* Builder Sales Desk & Launch Portal */}
              <div className="cardBg newBorder mt-4 rounded-2xl border p-5 shadow-card">
                <div className="mb-2 flex items-center gap-2.5 border-b border-surface-border pb-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-s29-heading leading-tight">Builder Sales Desk</h3>
                    <p className="text-xs text-s29-muted">Official launch portal direct with builder representatives.</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUnitForDeposit({ configuration: 'Featured Project Unit' });
                      setIsTokenModalOpen(true);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-soft-xs transition-all duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    <CreditCard className="h-4 w-4 shrink-0" />
                    Book Unit with Token Deposit
                  </button>

                  <div className="w-full">
                    <PropertyBrochureButton
                      propertyId={projectDetails?.id}
                      propertyTitle={projectDetails?.title}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsGatePassModalOpen(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-surface-border bg-surface-canvas/70 px-4 py-2.5 text-xs font-semibold text-s29-heading transition-all duration-200 hover:border-indigo-500/40 hover:bg-indigo-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-surface-elevated/70"
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                    Get Digital QR Gate Pass
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const phone = (projectDetails?.customer?.mobile || "").replace(/[^0-9]/g, '');
                      if (!phone) {
                        toast.error("Sales desk contact number is not available.");
                        return;
                      }
                      window.open(`https://wa.me/${phone}?text=Hi,%20I%20would%20like%20to%20book%20a%20VIP%20site%20visit%20for%20${encodeURIComponent(projectDetails?.title || 'this project')}.`, '_blank');
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-surface-border bg-surface-canvas/70 px-4 py-2.5 text-xs font-semibold text-s29-heading transition-all duration-200 hover:border-blue-500/40 hover:bg-blue-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-surface-elevated/70"
                  >
                    <Calendar className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                    Book VIP Site Visit
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsVisitSchedulerOpen(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-surface-border bg-surface-canvas/70 px-4 py-2.5 text-xs font-semibold text-s29-heading transition-all duration-200 hover:border-amber-500/40 hover:bg-amber-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-surface-elevated/70"
                  >
                    <Calendar className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    Schedule Guided Site Visit
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const phone = (projectDetails?.customer?.mobile || "").replace(/[^0-9]/g, '');
                      if (!phone) {
                        toast.error("Sales desk contact number is not available.");
                        return;
                      }
                      window.open(`https://wa.me/${phone}?text=Hello,%20I%20am%20inquiring%20about%20${encodeURIComponent(projectDetails?.title || 'the project')}.`, '_blank');
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-surface-border bg-surface-canvas/70 px-4 py-2.5 text-xs font-semibold text-s29-heading transition-all duration-200 hover:border-emerald-500/40 hover:bg-emerald-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-surface-elevated/70"
                  >
                    <MessageSquare className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    WhatsApp Direct Sales Desk
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="primaryBackgroundBg">
        <div className="container mx-auto px-3 py-8">
          {/* Similar Projects */}
          {similarProjects && similarProjects.length > 0 && (
            <HomeNewSectionTwo
              data={similarProjects}
              type="similar_projects_section"
              title={t("similarProjects")}
              name={"similarProjects"}
            />
          )}
        </div>
      </div>
      {isShareModalOpen && (
        <ShareDialog
          title={t("shareProjectTitle")}
          subtitle={t("shareProjectSubtitle")}
          open={isShareModalOpen}
          onOpenChange={() => setIsShareModalOpen(false)}
          pageUrl={currentUrl}
          slug={slug}
        />
      )}

      {/* LightBox Component */}
      <LightBox
        photos={galleryPhotos || []}
        viewerIsOpen={viewerIsOpen}
        currentImage={currentImage}
        onClose={() => setViewerIsOpen(false)}
        title_image={projectDetails?.image}
        setCurrentImage={setCurrentImage}
        isProject={true}
      />
      {isMobile && isShare && <MobileBottomSheet isShare={true} />}

      <TokenDepositModal
        isOpen={isTokenModalOpen}
        onClose={() => setIsTokenModalOpen(false)}
        unit={selectedUnitForDeposit}
        property={projectDetails}
        onDepositConfirmed={(data) => {
          toast.success("Token deposit recorded! Booking reference: " + (data?.booking_reference || "ESC-CONFIRMED"));
          setIsTokenModalOpen(false);
        }}
      />

      <SiteVisitGatePassModal
        isOpen={isGatePassModalOpen}
        onClose={() => setIsGatePassModalOpen(false)}
        passData={{
          gate_pass_qr_token: projectDetails?.id ? `SQ29-GP-${projectDetails.id}` : "",
          gate_pass_pin: "",
          visitor_name: "",
          visitor_phone: projectDetails?.customer?.mobile || "",
          visit_date: new Date().toISOString().split("T")[0],
          time_slot: "",
          project_title: projectDetails?.title,
          project_location: projectDetails?.city,
          status: "CONFIRMED",
        }}
      />

      <SiteVisitSchedulerModal
        isOpen={isVisitSchedulerOpen}
        onClose={() => setIsVisitSchedulerOpen(false)}
        property={projectDetails}
      />
    </section>
  );
};

export default ProjectDetails;
