import { useRouter } from "next/router";
import { useEffect, useRef, useState, useCallback } from "react";
import { useTranslation } from "../context/TranslationContext";
import PropertyVerticalCard from "../cards/PropertyVerticalCard";
import { getAgentPropertiesApi, getStoriesApi } from "@/api/apiRoutes";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PropertyCardSkeleton from "../skeletons/PropertyCardSkeleton";
import ProjectCardSkeleton from "../skeletons/ProjectCardSkeleton";
import AgentHorizontalCardSkeleton from "../skeletons/AgentHorizontalCardSkeleton";
import UnlockPremiumPropertyCardSkeleton from "../skeletons/UnlockPremiumPropertyCardSkeleton";
import AboutAgentSkeleton from "../skeletons/AboutAgentSkeleton";
import ProjectCardWithSwiper from "../cards/ProjectCardWithSwiper";
import AgentVerticleCard from "../cards/AgentVerticleCard";
import UnlockPremiumPropertyCard from "../cards/UnlockPremiumPropertyCard";
import ShareDialog from "../reusable-components/ShareDialog";
import { useSelector, useDispatch } from "react-redux";
import { setStoriesData } from "@/redux/slices/storiesSlice";
import { useIsMobile } from "@/hooks/use-mobile";
import MobileBottomSheet from "../mobile-bottom-sheet/MobileBottomSheet";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import { AppointmentScheduleModal } from "../appointment-modal";
import { showLoginSwal, generateBase64FilterUrl, decodeBase64FilterUrl, buildProjectFilters, getPostedSinceString } from "@/utils/helperFunction";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import LoginModal from "../modal/LoginModal";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import PropertySideFilter from "../pagescomponents/PropertySideFilter";
import ProjectSideFilter from "../pagescomponents/ProjectSideFilter";
import { IoFilterSharp } from "react-icons/io5";
import { useQuery } from "@tanstack/react-query";
import { agentDetailQueryDef, agentProjectsQueryDef } from "@/lib/agentDetailQueries";
import { trackEvent } from "@/utils/analytics";
import { useAuthStatus } from "@/hooks/useAuthStatus";
import { useActiveLocale } from "@/hooks/useActiveLocale";

const AgentDetails = () => {
  const t = useTranslation();
  const router = useRouter();
  const { slug, lang } = router?.query;

  const isRtl = useSSRSafeIsRTL()

  // Tab state management - default to properties
  const [selectedTab, setSelectedTab] = useState("properties");
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [propertyFilters, setPropertyFilters] = useState({});
  const [projectFilters, setProjectFilters] = useState({});
  const userData = useSelector((state) => state?.User?.data);
  const language = useActiveLocale();
  const activeCountryId = useSelector((state) => state.CountrySettings?.active_country?.id);
  const dispatch = useDispatch();

  // Configuration - Separate limits for properties and projects
  const propertiesLimit = 8; // Limit for properties tab
  const isAdminView = router?.query?.is_admin === "true";
  const agentDetailQuery = useQuery(
    agentDetailQueryDef({ slug, isAdmin: isAdminView, limit: propertiesLimit })
  );
  const agentProjectsQuery = useQuery(
    agentProjectsQueryDef({ slug, isAdmin: isAdminView, limit: 6 })
  );

  // Agent data state
  const [agentDetails, setAgentDetails] = useState(() => {
    const customerData = agentDetailQuery.data?.data?.customer_data;
    return customerData ? { ...customerData, is_admin: isAdminView } : null;
  });
  const [isAgentLoading, setIsAgentLoading] = useState(() => !agentDetailQuery.data);
  const [error, setError] = useState(null);

  // Properties state — seeded from the SSR-prefetched page-1 agentDetailQuery so the properties tab has real content in the initial HTML instead of waiting for the client-only filter-sync effect (gated on router.isReady).
  const [properties, setProperties] = useState(() => agentDetailQuery.data?.data?.properties_data || []);
  const [isPropertiesLoading, setIsPropertiesLoading] = useState(() => !agentDetailQuery.data);
  const [propertiesOffset, setPropertiesOffset] = useState(0);
  const [propertiesTotal, setPropertiesTotal] = useState(() => agentDetailQuery.data?.total || 0);
  const [loadingMoreProperties, setLoadingMoreProperties] = useState(false);
  // Backend's `total` can be inflated relative to what properties_data actually returns
  // (e.g. a property counted in the stat but excluded from the listing) — once a page
  // comes back empty, stop offering Load More regardless of what `total` still claims.
  const [propertiesExhausted, setPropertiesExhausted] = useState(false);

  // Projects state — same SSR-seeding via agentProjectsQuery.
  const [projects, setProjects] = useState(() => agentProjectsQuery.data?.data?.projects_data || []);
  const [isProjectsLoading, setIsProjectsLoading] = useState(() => !agentProjectsQuery.data);
  const [projectsOffset, setProjectsOffset] = useState(0);
  const [projectsTotal, setProjectsTotal] = useState(() => agentProjectsQuery.data?.total || 0);
  const [loadingMoreProjects, setLoadingMoreProjects] = useState(false);
  const [projectsExhausted, setProjectsExhausted] = useState(false);

  const [isFeatureAvailable, setIsFeatureAvailable] = useState(() => agentDetailQuery.data?.data?.feature_available || false);
  const [premiumPropertiesCount, setPremiumPropertiesCount] = useState(() => agentDetailQuery.data?.data?.premium_properties_count || 0);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const projectsLimit = 6;   // Limit for projects tab
  const [isExpanded, setIsExpanded] = useState(false);
  const [showAppointmentModule, setShowAppointmentModule] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const trackedAgentIdRef = useRef(null);
  const isFirstPropertiesFilterSyncRef = useRef(true);

  const isBookingFromProperty = false;

  const currentUrl = `${process.env.NEXT_PUBLIC_WEB_URL}/agent-details/${agentDetails?.slug_id}${router?.query?.is_admin === "true" ? `?is_admin=true&share=true&lang=${lang}` : `?share=true&lang=${lang}`}`;


  const isMobile = useIsMobile();
  const isShare = router?.query?.share === "true";
  // Fetch agent basic data on component mount
  const fetchAgentBasicData = async ({ silent = false } = {}) => {
    try {
      if (!slug) return;

      if (!silent) {
        setIsAgentLoading(true);
        setIsPropertiesLoading(true);
      }
      const res = await getAgentPropertiesApi({
        slug_id: slug,
        is_projects: "",
        is_admin: router?.query?.is_admin === "true" ? "1" : "",
        limit: propertiesLimit.toString(),
        offset: "0",
      });

      if (!res.error && res.data?.customer_data) {
        let agent = { ...res.data.customer_data, is_admin: router?.query?.is_admin === "true" };
        setAgentDetails(agent);
        setIsFeatureAvailable(res.data.feature_available);
        setPremiumPropertiesCount(res.data.premium_properties_count);
        setProperties(res.data?.properties_data || []);
        setPropertiesTotal(res.total || 0);
        if (agent.id) {
          fetchAgentStories(agent.id);
          if (trackedAgentIdRef.current !== agent.id) {
            trackedAgentIdRef.current = agent.id;
            trackEvent('view_item', {
              item_id: agent.id,
              item_category: 'agent',
            });
          }
        }
      } else {
        setError(res.message || "Failed to load agent data");
      }
    } catch (error) {
      console.error("Error fetching agent basic data:", error);
      setError("Failed to load agent data");
    } finally {
      if (!silent) setIsAgentLoading(false);
      setIsPropertiesLoading(false);
    }
  };

  // Fetch this agent's stories so the profile photo can show the story ring
  const fetchAgentStories = async (agentId) => {
    try {
      const res = await getStoriesApi({ agent_id: agentId });
      if (!res.error) {
        dispatch(setStoriesData(res.data));
      }
    } catch (error) {
      console.error("Error fetching agent stories:", error);
    }
  };

  // Fetch properties data
  const fetchPropertiesData = async (
    isLoadMore = false,
    offsetOverride = null,
    filtersOverride = null,
    { silent = false } = {},
  ) => {
    try {
      if (!slug) return;

      if (!isLoadMore) {
        if (!silent) setIsPropertiesLoading(true);
        if (offsetOverride === null) setPropertiesOffset(0);
      } else {
        setLoadingMoreProperties(true);
      }

      // Use offsetOverride if provided, otherwise use current offset logic
      const currentOffset =
        offsetOverride !== null
          ? offsetOverride
          : isLoadMore
            ? propertiesOffset
            : 0;

      const activeFilters = filtersOverride !== null ? filtersOverride : propertyFilters;
      const base64Filters = generateBase64FilterUrl(activeFilters, {});

      const apiParams = {
        slug_id: slug,
        is_projects: "",
        is_admin: router?.query?.is_admin === "true" ? "1" : "",
        limit: propertiesLimit.toString(),
        offset: currentOffset.toString(),
      };

      if (base64Filters) {
        apiParams.filters = base64Filters;
      }

      const res = await getAgentPropertiesApi(apiParams);

      if (!res.error) {
        const newProperties = res.data?.properties_data || [];

        if (isLoadMore) {
          setProperties((prev) => [...prev, ...newProperties]);
          if (newProperties.length === 0) setPropertiesExhausted(true);
        } else {
          setProperties(newProperties);
          setPropertiesExhausted(false);
        }

        setPropertiesTotal(res.total || 0);

        // Update agent details if not already loaded
        if (!agentDetails && res.data?.customer_data) {
          let agent = { ...res.data.customer_data, is_admin: router?.query?.is_admin === "true" };
          setAgentDetails(agent);
        }
      } else {
        setError(res.message || "Failed to load properties");
      }
    } catch (error) {
      console.error("Error fetching properties:", error);
      setError("Failed to load properties");
    } finally {
      if (!silent) setIsPropertiesLoading(false);
      setLoadingMoreProperties(false);
    }
  };

  // Fetch projects data
  const fetchProjectsData = async (
    isLoadMore = false,
    offsetOverride = null,
    filtersOverride = null,
    { silent = false } = {},
  ) => {
    try {
      if (!slug) return;

      if (!isLoadMore) {
        if (!silent) setIsProjectsLoading(true);
        if (offsetOverride === null) setProjectsOffset(0);
      } else {
        setLoadingMoreProjects(true);
      }

      // Use offsetOverride if provided, otherwise use current offset logic
      const currentOffset =
        offsetOverride !== null
          ? offsetOverride
          : isLoadMore
            ? projectsOffset
            : 0;

      const activeFilters = filtersOverride !== null ? filtersOverride : projectFilters;
      const { encodedFilters } = buildProjectFilters(activeFilters);

      const apiParams = {
        slug_id: slug,
        is_projects: "1",
        limit: projectsLimit.toString(),
        is_admin: router?.query?.is_admin === "true" ? "1" : "",
        offset: currentOffset.toString(),
      };

      if (encodedFilters) {
        apiParams.filters = encodedFilters;
      }

      const res = await getAgentPropertiesApi(apiParams);

      if (!res.error) {
        const newProjects = res.data?.projects_data || [];

        if (isLoadMore) {
          setProjects((prev) => [...prev, ...newProjects]);
          if (newProjects.length === 0) setProjectsExhausted(true);
        } else {
          setProjects(newProjects);
          setProjectsExhausted(false);
        }

        setProjectsTotal(res.total || 0);

        // Update agent details if not already loaded
        if (!agentDetails && res.data?.customer_data) {
          let agent = { ...res.data.customer_data, is_admin: router?.query?.is_admin === "true" };
          setAgentDetails(agent);
        }
      } else {
        setError(res.message || "Failed to load projects");
      }
    } catch (error) {
      console.error("Error fetching projects:", error);
      setError("Failed to load projects");
    } finally {
      if (!silent) setIsProjectsLoading(false);
      setLoadingMoreProjects(false);
    }
  };

  // A country switch also drives a language change (see Header's handleCountryChange), so this effect fires twice for one switch (activeCountryId, then language), duplicating fetchAgentBasicData/fetchAgentStories. Debounce every run after mount so the cascade coalesces into one fetch.
  const hasMountedSlugLocaleRef = useRef(false);
  useEffect(() => {
    if (!slug) return;

    if (!hasMountedSlugLocaleRef.current) {
      hasMountedSlugLocaleRef.current = true;
      fetchAgentBasicData();
      if (selectedTab === "projects") {
        fetchProjectsData(false, 0, projectFilters);
      }
      return;
    }

    const timeoutId = setTimeout(() => {
      fetchAgentBasicData();
      if (selectedTab === "projects") {
        fetchProjectsData(false, 0, projectFilters);
      }
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [slug, language, activeCountryId]);

  // Silent refetch on login/logout so agent-scoped fields stay in sync
  const hasMountedAuthRef = useRef(false);
  const isUserLoggedIn = useAuthStatus();
  useEffect(() => {
    if (!hasMountedAuthRef.current) {
      hasMountedAuthRef.current = true;
      return;
    }
    if (!slug) return;
    fetchAgentBasicData({ silent: true });
    if (selectedTab === "properties") fetchPropertiesData(false, 0, propertyFilters, { silent: true });
    if (selectedTab === "projects") fetchProjectsData(false, 0, projectFilters, { silent: true });
  }, [isUserLoggedIn]);

  const handleTabChange = (value) => {
    setSelectedTab(value);
  };

  const initializePropertyFiltersFromQuery = useCallback(() => {
    const query = router?.query || {};
    if (query.filters) {
      try {
        const decoded = decodeBase64FilterUrl(decodeURIComponent(query.filters));
        return {
          property_type: decoded.property_type === 0 ? "Sell" : decoded.property_type === 1 ? "Rent" : "All",
          category_id: decoded.category_id || "",
          city: decoded.location?.city || "",
          state: decoded.location?.state || "",
          country: decoded.location?.country || "",
          min_price: decoded.price?.min_price || "",
          max_price: decoded.price?.max_price || "",
          posted_since: getPostedSinceString(decoded.posted_since) || "anytime",
          promoted: decoded.flags?.promoted === 1,
          keywords: decoded.search || "",
          amenities: decoded.parameters || [],
          nearbyPlaces: decoded.nearby_places || [],
          is_premium: decoded.flags?.get_all_premium_properties === 1,
        };
      } catch (error) {
        console.error("Error decoding property filters:", error);
      }
    }
    return {
      property_type: "",
      category_id: "",
      city: "",
      state: "",
      country: "",
      min_price: "",
      max_price: "",
      posted_since: "anytime",
      promoted: false,
      keywords: "",
      amenities: [],
      nearbyPlaces: [],
      is_premium: false,
    };
  }, [router?.query]);

  const initializeProjectFiltersFromQuery = useCallback(() => {
    const query = router?.query || {};
    if (query.filters) {
      try {
        const decoded = decodeBase64FilterUrl(decodeURIComponent(query.filters));
        return {
          keywords: decoded?.search || "",
          category_id: decoded?.category_id || "",
          city: decoded?.location?.city || "",
          state: decoded?.location?.state || "",
          country: decoded?.location?.country || "",
          posted_since: getPostedSinceString(decoded?.posted_since) || "anytime",
          promoted: decoded?.flags?.promoted === 1,
          is_premium: decoded?.flags?.get_all_premium_properties === 1,
          most_viewed: decoded?.flags?.most_views === 1,
          most_liked: decoded?.flags?.most_liked === 1,
          project_type: decoded?.project_type === 0 ? "upcoming" : decoded?.project_type === 1 ? "under_construction" : "All",
        };
      } catch (error) {
        console.error("Error decoding project filters:", error);
      }
    }
    return {
      keywords: "",
      category_id: "",
      city: "",
      state: "",
      country: "",
      posted_since: "anytime",
      promoted: false,
      is_premium: false,
      most_viewed: false,
      most_liked: false,
      project_type: "All",
    };
  }, [router?.query]);

  // Sync property filters from query
  useEffect(() => {
    if (router?.isReady && selectedTab === "properties") {
      const newFilters = initializePropertyFiltersFromQuery();
      setPropertyFilters(newFilters);
      setPropertiesOffset(0);

      const skipInitialFetch = isFirstPropertiesFilterSyncRef.current && !router?.query?.filters;
      isFirstPropertiesFilterSyncRef.current = false;

      if (!skipInitialFetch) fetchPropertiesData(false, 0, newFilters);
    }
  }, [router?.isReady, router?.query?.filters, selectedTab]);

  // Sync project filters from query
  useEffect(() => {
    if (router?.isReady && selectedTab === "projects") {
      const newFilters = initializeProjectFiltersFromQuery();
      setProjectFilters(newFilters);
      setProjectsOffset(0);
      fetchProjectsData(false, 0, newFilters);
    }
  }, [router?.isReady, router?.query?.filters, selectedTab]);

  const handlePropertyFilterApply = (newFilters) => {
    if (isFilterSheetOpen) {
      setIsFilterSheetOpen(false);
    }

    const base64Filters = generateBase64FilterUrl(newFilters, {});

    try {
      if (base64Filters) {
        const encodedFilters = encodeURIComponent(base64Filters);
        router?.push(
          {
            pathname: `/agent-details/${slug}`,
            query: { ...router.query, filters: encodedFilters }
          },
          `/agent-details/${slug}/?filters=${encodedFilters}&lang=${lang}`
        );
      } else {
        const cleanQuery = { ...router.query };
        delete cleanQuery.filters;
        router?.push(
          {
            pathname: `/agent-details/${slug}`,
            query: cleanQuery
          },
          `/agent-details/${slug}/?lang=${lang}`
        );
      }
    } catch (error) {
      console.error("Error updating URL with property filters:", error);
    }
  };

  const handleClearPropertyFilter = () => {
    if (isFilterSheetOpen) {
      setIsFilterSheetOpen(false);
    }

    try {
      const cleanQuery = { ...router.query };
      delete cleanQuery.filters;
      router?.push(
        {
          pathname: `/agent-details/${slug}`,
          query: cleanQuery
        },
        `/agent-details/${slug}/?lang=${lang}`
      );
    } catch (error) {
      console.error("Error clearing property filters from URL:", error);
    }
  };

  const handleProjectFilterApply = (newFilters) => {
    if (isFilterSheetOpen) {
      setIsFilterSheetOpen(false);
    }

    const { encodedUrlFilters } = buildProjectFilters(newFilters);

    try {
      if (encodedUrlFilters) {
        router?.push(
          {
            pathname: `/agent-details/${slug}`,
            query: { ...router.query, filters: encodedUrlFilters }
          },
          `/agent-details/${slug}/?filters=${encodedUrlFilters}&lang=${lang}`
        );
      } else {
        const cleanQuery = { ...router.query };
        delete cleanQuery.filters;
        router?.push(
          {
            pathname: `/agent-details/${slug}`,
            query: cleanQuery
          },
          `/agent-details/${slug}/?lang=${lang}`
        );
      }
    } catch (error) {
      console.error("Error updating URL with project filters:", error);
    }
  };

  const handleClearProjectFilter = () => {
    if (isFilterSheetOpen) {
      setIsFilterSheetOpen(false);
    }

    try {
      const cleanQuery = { ...router.query };
      delete cleanQuery.filters;
      router?.push(
        {
          pathname: `/agent-details/${slug}`,
          query: cleanQuery
        },
        `/agent-details/${slug}/?lang=${lang}`
      );
    } catch (error) {
      console.error("Error clearing project filters from URL:", error);
    }
  };

  // Handle load more for properties
  const handleLoadMoreProperties = () => {
    const newOffset = propertiesOffset + propertiesLimit;
    fetchPropertiesData(true, newOffset);
    setPropertiesOffset(newOffset);
  };

  // Handle load more for projects
  const handleLoadMoreProjects = () => {
    const newOffset = projectsOffset + projectsLimit;
    fetchProjectsData(true, newOffset);
    setProjectsOffset(newOffset);
  };

  // Calculate if more data is available
  // `propertiesTotal` counts premium-locked properties too, but those never come back in
  // properties_data without a package (feature_available) — so length can never catch up to
  // the raw total and Load More would show forever. Subtract the locked premium count first.
  const visiblePropertiesTotal = !isFeatureAvailable
    ? Math.max(propertiesTotal - premiumPropertiesCount, 0)
    : propertiesTotal;
  const hasMoreProperties = properties.length < visiblePropertiesTotal && !propertiesExhausted;
  const hasMoreProjects = projects.length < projectsTotal && !projectsExhausted;


  const handleNextStep = (selectedProperty = null) => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleOpenAppointmentModal = () => {
    if (!userData?.id) {
      return showLoginSwal(
        "oops",
        "plzLogFirsttoAccess",
        () => {
          setShowLoginModal(true);
        },
        t
      )
    }
    setCurrentStep(1); // Reset to step 1 to show property selection
    setShowAppointmentModule(true);
  };

  const handleCloseAppointmentModal = () => {
    setShowAppointmentModule(false);
    setCurrentStep(1); // Reset step when closing
  };

  const handleBookingStep = (step) => {
    setCurrentStep(step);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="primaryBackgroundBg">
        <div className="container mx-auto px-3 sm:px-4">
          <NewBreadcrumb
            title={t("agentDetails")}
            items={[
              { label: t("allAgents"), href: `/all/agents` },
              { label: t("agentDetails"), href: `/agent-details/${slug}` },
            ]}
            showLike={false}
            setIsShareModalOpen={setIsShareModalOpen}
          />
        </div>
      </div>
      <div className="container mx-auto px-3 py-5 sm:px-4 sm:py-8">
        <div className="flex flex-col lg:flex-row items-start gap-6">
          <div className="w-full lg:w-[300px] xl:w-[386px] lg:shrink-0 flex flex-col gap-6 lg:sticky lg:top-[calc(66px+1rem)] lg:self-start">
            {isAgentLoading ? (
              <AgentHorizontalCardSkeleton />
            ) : agentDetails ? (
              <AgentVerticleCard
                agentDetails={agentDetails}
                setShowAppointmentModule={handleOpenAppointmentModal}
                setIsShareModalOpen={setIsShareModalOpen}
              />
            ) : (
              <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-card">
                <p className="text-muted-foreground">{t("agentNotFound")}</p>
              </div>
            )}

            {premiumPropertiesCount > 0 && !isFeatureAvailable && (
              isAgentLoading ? (
                <UnlockPremiumPropertyCardSkeleton />
              ) : (
                <UnlockPremiumPropertyCard count={premiumPropertiesCount} />
              )
            )}
          </div>

          <div className="w-full flex-1 min-w-0">
            {/* Main Content - Tabs */}
            <Tabs
              value={selectedTab}
              onValueChange={handleTabChange}
              className="w-full"
              dir={isRtl ? "rtl" : "ltr"}
            >
              {/* Tab Header */}
              <div className="sticky top-[calc(66px+1rem)] z-30 mb-6 flex flex-col md:flex-row h-fit items-center gap-3 justify-between border border-border bg-card rounded-2xl p-3 sm:p-4 shadow-card">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full justify-between">
                  <TabsList className="flex flex-col sm:flex-row w-full sm:w-auto h-full items-stretch sm:items-center gap-2 sm:gap-3 bg-transparent xl:w-auto">
                    <TabsTrigger
                      value="properties"
                      className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 text-sm sm:text-base font-medium whitespace-nowrap transition-all duration-200 text-foreground xl:flex-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {t("properties")} ({agentDetails?.total_properties || 0})
                    </TabsTrigger>
                    <TabsTrigger
                      value="projects"
                      className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 text-sm sm:text-base font-medium whitespace-nowrap transition-all duration-200 text-foreground xl:flex-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {t("projects")} ({agentDetails?.total_projects || 0})
                    </TabsTrigger>
                    {router?.query?.is_admin !== "true" && (
                      <TabsTrigger
                        value="about"
                        className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 text-sm sm:text-base font-medium whitespace-nowrap transition-all duration-200 text-foreground xl:flex-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {t("about")} {t("agent")}
                      </TabsTrigger>
                    )}
                  </TabsList>

                  {(selectedTab === "properties" || selectedTab === "projects") && (
                    <button
                      onClick={() => setIsFilterSheetOpen(true)}
                      className="text-foreground border-border hover:bg-primary hover:text-primary-foreground hover:border-transparent flex items-center justify-center gap-2 rounded-xl border bg-card px-4 py-2 sm:px-5 sm:py-2.5 text-sm sm:text-base font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
                    >
                      <IoFilterSharp size={18} />
                      {t("filter")}
                    </button>
                  )}
                </div>
              </div>
              {/* About Agent Tab Content */}
              {router?.query?.is_admin !== "true" && (
                <TabsContent value="about" className="mt-0 space-y-6">
                  {isAgentLoading ? (
                    <AboutAgentSkeleton />
                  ) : agentDetails?.agent_profile?.about_me ? (
                    <div className="rounded-2xl border border-border bg-card shadow-card">
                      <div className="text-foreground border-b border-border p-4 text-base md:text-xl font-bold sm:p-6">
                        {t("about")} {t("agent")}
                      </div>
                      <div className="p-4 sm:p-6">
                        <div className="text-muted-foreground text-sm font-medium md:text-base leading-relaxed">
                          {agentDetails?.agent_profile?.about_me}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-border bg-card py-12 text-center shadow-card sm:py-16">
                      <div className="mx-auto max-w-md">
                        <p className="mb-2 text-base text-muted-foreground sm:text-lg">
                          {t("noAboutInfoAvailable")}
                        </p>
                        <p className="text-sm text-muted-foreground/80">
                          {t("contactVerifiedAgentForMoreInfo")}
                        </p>
                      </div>
                    </div>
                  )}
                </TabsContent>
              )}

              {/* Properties Tab Content */}
              <TabsContent value="properties" className="mt-0 space-y-6">
                {isPropertiesLoading ? (
                  <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {[...Array(6)].map((_, index) => (
                      <PropertyCardSkeleton key={index} />
                    ))}
                  </div>
                ) : properties && properties.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
                      {properties.map((property) => (
                        <PropertyVerticalCard
                          key={property.id}
                          property={property}
                        />
                      ))}
                    </div>

                    {/* Load More Properties */}
                    {hasMoreProperties && (
                      <div className="flex justify-center pt-4">
                        {loadingMoreProperties ? (
                          <div className="custom-loader"></div>
                        ) : (
                          <button
                            onClick={handleLoadMoreProperties}
                            className="brandColor brandBorder hover:primaryBg hover:primaryTextColor hover:text-white hover:border-transparent rounded-lg border bg-transparent px-6 py-3 text-sm font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-base"
                          >
                            {t("loadMore")} {t("listing")}
                          </button>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-2xl border border-border bg-card py-12 text-center shadow-card sm:py-16">
                    <div className="mx-auto max-w-md">
                      <p className="mb-2 text-base text-muted-foreground sm:text-lg">
                        {t("noPropertiesFound")}
                      </p>
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* Proects Tab Cojntent */}
              <TabsContent value="projects" className="mt-0 space-y-6">
                {isProjectsLoading ? (
                  <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {[...Array(6)].map((_, index) => (
                      <ProjectCardSkeleton key={index} />
                    ))}
                  </div>
                ) : projects && projects.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
                      {projects.map((project) => (
                        <ProjectCardWithSwiper
                          key={project.id}
                          data={project}
                        />
                      ))}
                    </div>

                    {/* Load More Projects */}
                    {hasMoreProjects && (
                      <div className="flex justify-center pt-4">
                        {loadingMoreProjects ? (
                          <div className="custom-loader"></div>
                        ) : (
                          <button
                            onClick={handleLoadMoreProjects}
                            className="brandColor brandBorder hover:primaryBg hover:primaryTextColor hover:text-white hover:border-transparent rounded-lg border bg-transparent px-6 py-3 text-sm font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-base"
                          >
                            {t("loadMore")} {t("projects")}
                          </button>
                        )}
                      </div>
                    )}
                  </>
                ) : !isProjectsLoading && projectsTotal > 0 && !isFeatureAvailable ? (
                  <div className="rounded-2xl border border-border bg-card py-12 text-center shadow-card sm:py-16">
                    <div className="flex flex-col items-center justify-center gap-4">
                      <div className="text-foreground text-2xl font-bold">
                        {t("unlockPremiumProjects")}
                      </div>
                      <div className="text-muted-foreground text-base font-medium">
                        {t("thisAgentHas")} {projectsTotal}{" "}
                        {t("exclusivePremiumListingsAvailable")}
                      </div>
                      <div>
                        <button className="bg-primary text-primary-foreground rounded-xl px-6 py-3 text-sm font-medium transition-all duration-300 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                          onClick={() => router.push(`/subscription-plan?lang=${lang}`)}
                        >
                          {t("subscribeNow")}
                        </button>
                      </div>
                    </div>
                  </div>
                ) :
                  (
                    <div className="rounded-2xl border border-border bg-card py-12 text-center shadow-card sm:py-16">
                      <div className="mx-auto max-w-md">
                        <p className="mb-2 text-base text-muted-foreground sm:text-lg">
                          {t("noProjectsFound")}
                        </p>
                      </div>
                    </div>
                  )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
      {isShareModalOpen && (
        <ShareDialog
          open={isShareModalOpen}
          onOpenChange={setIsShareModalOpen}
          title={t("shareAgentDetails")}
          subtitle={t("shareAgentDetailsSubtitle")}
          pageUrl={currentUrl}
        />
      )}
      {isMobile && isShare && <MobileBottomSheet isShare={true} />}
      {showAppointmentModule && (
        <AppointmentScheduleModal
          properties={properties}
          isOpen={showAppointmentModule}
          onClose={handleCloseAppointmentModal}
          onContinue={handleNextStep}
          handlePrev={handlePrevStep}
          totalSteps={3}
          isBookingFromProperty={isBookingFromProperty}
          currentStep={currentStep}
          agentDetails={agentDetails}
          handleBookingStep={handleBookingStep}
        />
      )}
      {showLoginModal && (
        <LoginModal setShowLogin={setShowLoginModal} showLogin={showLoginModal} />
      )}

      {/* Sidebar Filter Sheet */}
      <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
        <SheetContent
          side={isRtl ? "left" : "right"}
          className="flex h-full w-full flex-col place-content-center !p-0 [&>button]:hidden"
        >
          <div className="overflow-y-auto no-scrollbar h-full p-2">
            {selectedTab === "properties" ? (
              <PropertySideFilter
                showBorder={false}
                onFilterApply={handlePropertyFilterApply}
                handleClearFilter={handleClearPropertyFilter}
                currentFilters={propertyFilters}
                isMobileSheet={isFilterSheetOpen}
                setIsFilterSheetOpen={setIsFilterSheetOpen}
                // The sheet slides in from the right, so the pickers open into the space on its
                // left — except on phones, where it leaves no room to either side.
                popoverSide={isMobile ? "top" : "left"}
              />
            ) : selectedTab === "projects" ? (
              <ProjectSideFilter
                showBorder={false}
                onFilterApply={handleProjectFilterApply}
                handleClearFilter={handleClearProjectFilter}
                currentFilters={projectFilters}
                isMobileSheet={isFilterSheetOpen}
                setIsFilterSheetOpen={setIsFilterSheetOpen}
              />
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default AgentDetails;
