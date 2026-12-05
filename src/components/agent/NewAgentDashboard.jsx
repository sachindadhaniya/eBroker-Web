import { useEffect, useState } from 'react';
import { useTranslation } from '../context/TranslationContext';
import ProfileCard from '../dashboard/ProfileCard';
import DataCards from '../dashboard/DataCards';
import VerifiedAgent from '../dashboard/VerifiedAgent';
import AgentFollowersCard from '../dashboard/AgentFollowersCard';
import PropertyProjectChart from '../dashboard/PropertyProjectChart';

import CategoryViewChart from '../dashboard/CategoryViewChart';
import ActiveSubscriptions from '../dashboard/ActiveSubscriptions';
import MostViewedListings from '../dashboard/MostViewedListings';
import RecentAppointments from '../dashboard/RecentAppointments';
import RecentChats from '../dashboard/RecentChats';
import DashboardCard from '../dashboard/DashboardCard';
import RecentlyAddedProperties from '../dashboard/RecentlyAddedProperties';
import RecentlyAddedProjects from '../dashboard/RecentlyAddedProjects';
import { Skeleton } from '@/components/ui/skeleton';
import { useSelector, useDispatch } from 'react-redux';
import { store } from '@/redux/store';
import { updateUserProfile, setRole } from '@/redux/slices/authSlice';
import { getAgentDashboardActivePackagesApi, getAgentDashboardListingsApi, getAgentDashboardMostViewedCategoryApi, getAgentDashboardMostViewedListingApi, getAgentDashboardSummaryApi, getAgentDashboardAppointmentsApi, getAgentFollowersApi, getUserProfileApi } from '@/api/apiRoutes';


import { FaHome, FaFileAlt, FaExclamation } from 'react-icons/fa';
import { useRouter } from 'next/router';
import { MdOutlineAssignment } from 'react-icons/md';
// Leads and monetization features are managed via dedicated sidebar routes

const NewAgentDashboard = () => {
    const t = useTranslation();
    const dispatch = useDispatch();
    const reduxUser = useSelector((state) => state.User?.data);
    const userData = reduxUser || store.getState()?.User?.data;
    const router = useRouter();

    const { lang } = router?.query;

    const [dashboardApiData, setDashboardApiData] = useState({
        summeryData: null,
        listingsData: null,
        mostViewedCategoryData: null,
        mostViewedListingData: null,
        appointmentsData: null,
        chatData: null
    });

    const [followersCount, setFollowersCount] = useState(userData?.followers_count || 0);
    const [activePackageList, setActivePackageList] = useState([]);
    const [activeSubscriptionsData, setActiveSubscriptionsData] = useState(null);

    const [loading, setLoading] = useState({
        summary: true,
        listings: true,
        categoryView: true,
        mostViewed: true,
        appointments: true,
        chats: true,
        activeSubscriptions: true,
        followers: true
    });


    // ✅ Common Defaults
    const defaultTimeFilter = 'yearly';
    const defaultTab = 'property';
    const defaultTimeFilterForMostViewed = 'last_three_months';

    // ✅ Centralized Filters
    const [filters, setFilters] = useState({
        propertyProject: defaultTimeFilter,
        categoryView: defaultTimeFilter,
        activeSubscription: null,
        mostViewed: defaultTimeFilterForMostViewed,
        mostViewedTab: defaultTab,
        propertyProjectTab: defaultTab,
        appointments: defaultTimeFilter
    });

    const appointmentLimit = 5;
    const [appointmentOffset, setAppointmentOffset] = useState(0);
    const [appointmentCurrentPage, setAppointmentCurrentPage] = useState(1);

    // =================== API CALLS ===================

    const fetchDashboardSummery = async () => {
        try {
            setLoading(prev => ({ ...prev, summary: true, chats: true, followers: true }));
            const [summaryRes, followersRes] = await Promise.allSettled([
                getAgentDashboardSummaryApi(),

                getAgentFollowersApi({ limit: "1", offset: "0" })
            ]);


            if (summaryRes.status === "fulfilled" && summaryRes.value?.data) {
                const summary = summaryRes.value.data;
                setDashboardApiData(prev => ({
                    ...prev,
                    summeryData: summary,
                    chatData: summary?.chats
                }));
                if (summary?.total_followers !== undefined && summary?.total_followers !== null) {
                    setFollowersCount(Number(summary.total_followers) || 0);
                }
            }



            if (followersRes.status === "fulfilled" && !followersRes.value?.error) {
                const total = followersRes.value?.total ?? followersRes.value?.meta?.total;
                if (total !== undefined && total !== null) {
                    setFollowersCount(Number(total) || 0);
                }
            }
        } catch (error) {
            console.error(t("errorFetchingDashboardData"), error);
        } finally {
            setLoading(prev => ({ ...prev, summary: false, chats: false, followers: false }));
        }
    };


    const fetchDashboardListings = async () => {
        try {
            setLoading(prev => ({ ...prev, listings: true }));
            const res = await getAgentDashboardListingsApi({
                type: filters.propertyProjectTab,
                range: filters.propertyProject
            });
            if (res?.data) {
                setDashboardApiData(prev => ({ ...prev, listingsData: res.data }));
            }
        } catch (error) {
            console.error(t("errorFetchingDashboardListings"), error);
        } finally {
            setLoading(prev => ({ ...prev, listings: false }));
        }
    };

    const fetchDashboardMostViewedCategory = async () => {
        try {
            setLoading(prev => ({ ...prev, categoryView: true }));
            const res = await getAgentDashboardMostViewedCategoryApi({
                range: filters.categoryView
            });
            if (res?.data) {
                setDashboardApiData(prev => ({
                    ...prev,
                    mostViewedCategoryData: res.data
                }));
            }
        } catch (error) {
            console.error(t("errorFetchingDashboardMostViewedCategory"), error);
        } finally {
            setLoading(prev => ({ ...prev, categoryView: false }));
        }
    };

    const fetchDashboardActivePackages = async () => {
        try {
            setLoading(prev => ({ ...prev, activeSubscriptions: true }));
            const res = await getAgentDashboardActivePackagesApi();
            if (res?.data && res.data.length > 0) {
                const packageList = res.data.map(pkg => ({
                    value: pkg.id.toString(),
                    label: pkg.translated_name || pkg.name
                }));
                setActivePackageList(packageList);
                setActiveSubscriptionsData(res.data);
                if (!filters.activeSubscription) {
                    setFilters(prev => ({
                        ...prev,
                        activeSubscription: packageList[0].value
                    }));
                }
            }
        } catch (error) {
            console.error(t("errorFetchingDashboardActivePackages"), error);
        } finally {
            setLoading(prev => ({ ...prev, activeSubscriptions: false }));
        }
    };

    const fetchDashboardMostViewedListing = async () => {
        try {
            setLoading(prev => ({ ...prev, mostViewed: true }));
            const res = await getAgentDashboardMostViewedListingApi({
                type: filters.mostViewedTab,
                range: filters.mostViewed
            });
            if (res?.data) {
                setDashboardApiData(prev => ({
                    ...prev,
                    mostViewedListingData: res.data
                }));
            }
        } catch (error) {
            console.error(t("errorFetchingDashboardMostViewedListing"), error);
        } finally {
            setLoading(prev => ({ ...prev, mostViewed: false }));
        }
    };

    const fetchDashboardAppointments = async () => {
        try {
            setLoading(prev => ({ ...prev, appointments: true }));
            const res = await getAgentDashboardAppointmentsApi({
                range: filters.appointments,
                offset: ((appointmentCurrentPage - 1) * appointmentLimit).toString(),
                limit: appointmentLimit.toString()
            });
            if (res?.data) {
                setDashboardApiData(prev => ({
                    ...prev,
                    appointmentsData: res.data
                }));
            }
        } catch (error) {
            console.error(t("errorFetchingDashboardAppointments"), error);
        } finally {
            setLoading(prev => ({ ...prev, appointments: false }));
        }
    };

    const [isVerifyingProfile, setIsVerifyingProfile] = useState(true);

    // =================== EFFECTS === Skip all API calls while agent application is pending/rejected review ===
    const isAgentApproved = Boolean(userData?.is_agent);
    const isPending = !isAgentApproved && userData?.become_agent_status === 'pending';
    const isRejected = !isAgentApproved && userData?.become_agent_status === 'rejected';

    // Proactively verify current user profile on mount to guarantee fresh approval state
    useEffect(() => {
        let isMounted = true;
        getUserProfileApi()
            .then((res) => {
                if (!isMounted) return;
                const freshUser = res?.data;
                if (freshUser) {
                    dispatch(updateUserProfile({ data: freshUser }));
                    if (freshUser?.is_agent) {
                        dispatch(setRole({ data: "agent" }));
                    }
                }
            })
            .catch((err) => {
                console.warn("Could not refresh agent profile on dashboard mount:", err);
            })
            .finally(() => {
                if (isMounted) {
                    setIsVerifyingProfile(false);
                }
            });
        return () => {
            isMounted = false;
        };
    }, [dispatch]);

    useEffect(() => {
        if (isPending || isRejected) return;
        fetchDashboardSummery();
        fetchDashboardActivePackages();
    }, [lang, isPending, isRejected]);

    useEffect(() => {
        if (isPending || isRejected) return;
        fetchDashboardListings();
    }, [filters.propertyProject, filters.propertyProjectTab, lang, isPending, isRejected]);

    useEffect(() => {
        if (isPending || isRejected) return;
        fetchDashboardMostViewedCategory();
    }, [filters.categoryView, lang, isPending, isRejected]);

    useEffect(() => {
        if (isPending || isRejected) return;
        fetchDashboardMostViewedListing();
    }, [filters.mostViewed, filters.mostViewedTab, lang, isPending, isRejected]);

    useEffect(() => {
        if (isPending || isRejected) return;
        fetchDashboardAppointments();
    }, [filters.appointments, appointmentCurrentPage, lang, isPending, isRejected]);

    // Handle appointment page change
    const handleAppointmentPageChange = (newPage) => {
        setAppointmentCurrentPage(newPage);
    };

    // Reset appointment page when filter changes
    useEffect(() => {
        setAppointmentCurrentPage(1);
    }, [filters.appointments, lang]);

    // =================== UI CONFIG ===================
    const timeframeOptions = [
        { value: 'weekly', label: t("thisWeek") },
        { value: 'monthly', label: t("thisMonth") },
        { value: 'yearly', label: t("thisYear") }
    ];
    const timeFrameOptionsForMostViewed = [
        { value: 'weekly', label: t("thisWeek") },
        { value: 'monthly', label: t("thisMonth") },
        { value: 'last_three_months', label: t("last3Months") },
    ];

    const viewTabs = [
        { value: 'property', label: t("property"), icon: FaHome },
        { value: 'project', label: t("projects"), icon: FaFileAlt }
    ];

    // =================== PENDING STATE UI ===================
    if (isVerifyingProfile && (isPending || isRejected)) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-8 w-48 rounded-lg" />
                <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
        );
    }

    if (isPending || isRejected) {
        return (
            <div className="space-y-4">
                <h1 className="text-xl md:text-2xl font-semibold mb-4 md:mb-6 text-foreground">{t("myDashboard")}</h1>

                <div className="bg-card border border-border rounded-2xl shadow-card w-full">
                    <div className="flex flex-col gap-6 items-center justify-center px-6 py-12 text-center">

                        {/* Icon circle */}
                        <div
                            className="primaryBgLight08 flex items-center justify-center rounded-full shrink-0"
                            style={{ width: 96, height: 96 }}
                        >
                            {isPending ? (
                                <MdOutlineAssignment
                                    size={44}
                                    className="primaryColor"
                                    aria-hidden="true"
                                />
                            ) : isRejected ? (
                                <FaExclamation
                                    size={44}
                                    className="primaryColor"
                                    aria-hidden="true"
                                />
                            ) : null}
                        </div>

                        {/* Text block */}
                        <div className="flex flex-col gap-2 items-center max-w-3xl">
                            {isPending ? (
                                <p className="font-bold text-sm md:text-base brandColor">
                                    {t("agentProfileUnderReview")}
                                </p>
                            ) : isRejected ? (
                                <p className="font-bold text-sm md:text-base brandColor">
                                    {t("agentProfileRejected")}
                                </p>
                            ) : null}
                            {isPending ? (
                                <p className="font-medium text-sm md:text-base leadColor">
                                    {t("agentPendingDescription")}
                                </p>
                            ) : isRejected ? (
                                <p className="font-medium text-sm md:text-base leadColor">
                                    {t("agentRejectedDescription")}
                                </p>
                            ) : null}
                        </div>

                        {/* Switch to User button */}
                        <button
                            onClick={() => {
                                if (isPending) {
                                    router.push(`/?lang=${lang}`);
                                    return;
                                }
                                router.push(`/become-agent?lang=${lang}`);
                            }}
                            className="bg-primary text-primary-foreground font-medium text-sm md:text-base rounded-xl p-2 md:px-3 md:py-2 hover:bg-primary/90 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {isPending ? t("switchToUser") : t("reapplyAgentForm")}
                        </button>

                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h1 className="text-xl md:text-2xl font-semibold mb-4 md:mb-6 text-foreground">{t("myDashboard")}</h1>

            {/* Profile & Data Cards */}
            <div className="bg-transparent">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
                    <div className="w-full">
                        <ProfileCard userName={userData?.name} />
                    </div>
                    <div className="w-full">
                        {loading.summary ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                                <Skeleton className="h-48 md:h-56 rounded-lg" />
                                <Skeleton className="h-48 md:h-56 rounded-lg" />
                                <Skeleton className="h-48 md:h-56 rounded-lg" />
                                <Skeleton className="h-48 md:h-56 rounded-lg" />
                            </div>
                        ) : (
                            <DataCards dashboardData={dashboardApiData.summeryData} />
                        )}
                    </div>
                </div>
            </div>

            {/* Leads & Monetization Hub */}
            <div className="bg-card rounded-2xl border border-border p-5 shadow-card">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-border gap-2">
                    <div>
                        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                            <span className="p-1.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">⚡</span>
                            Leads & Monetization Accelerator
                        </h2>
                        <p className="text-xs text-muted-foreground mt-0.5">High-velocity inbound lead routing, direct buyer contact unlocks, and NRI video concierge.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            Live SLA Desk Active
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    {/* Card 1: 15m SLA Inbound Leads */}
                    <div className="p-4 rounded-2xl border border-border bg-muted/30 hover:border-primary/40 transition-all shadow-card">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                                ⏱️
                            </div>
                            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                                15m SLA
                            </span>
                        </div>
                        <h3 className="font-bold text-foreground text-sm">Inbound Leads (15m SLA)</h3>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">Direct property inquiries with real-time countdown timer & high conversion guarantee.</p>
                        <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Priority Dispatch</span>
                            <button 
                                onClick={() => router.push(`/agent/sla-leads?lang=${lang || "en"}`)}
                                className="text-xs font-bold px-3 py-1.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                View Inbound &rarr;
                            </button>
                        </div>
                    </div>

                    {/* Card 2: Buyer Contact Unlocks */}
                    <div className="p-4 rounded-2xl border border-border bg-muted/30 hover:border-emerald-500/40 transition-all shadow-card">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                                🔓
                            </div>
                            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                Instant Access
                            </span>
                        </div>
                        <h3 className="font-bold text-foreground text-sm">Buyer Contact Unlocks</h3>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">Unmask genuine buyer verified mobile numbers, email, and direct WhatsApp contact.</p>
                        <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Verified Buyers</span>
                            <button 
                                onClick={() => router.push(`/agent/lead-access?lang=${lang || "en"}`)}
                                className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                Unlock Leads &rarr;
                            </button>
                        </div>
                    </div>

                    {/* Card 3: NRI Video Concierge */}
                    <div className="p-4 rounded-2xl border border-border bg-muted/30 hover:border-sky-500/40 transition-all shadow-card">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                                🌐
                            </div>
                            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400">
                                Global Clocks
                            </span>
                        </div>
                        <h3 className="font-bold text-foreground text-sm">NRI Video Concierge</h3>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">Host virtual showings for overseas buyers across Dubai, London, New York & Singapore.</p>
                        <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                            <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">Cross-Border</span>
                            <button 
                                onClick={() => router.push(`/agent/nri-concierge?lang=${lang || "en"}`)}
                                className="text-xs font-bold px-3 py-1.5 rounded-xl bg-sky-600 text-white hover:bg-sky-700 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                Open Concierge &rarr;
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Verified Agent & Followers CTA Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                <VerifiedAgent />
                <AgentFollowersCard
                    followersCount={followersCount}
                    isLoading={loading.followers}
                />
            </div>


            {/* Property Project Analytics */}
            <div className="w-full">
                <DashboardCard
                    title={t("propertyProjectAnalytics")}
                    filterOptions={timeframeOptions}
                    selectedFilter={filters.propertyProject}
                    onFilterChange={val => setFilters(prev => ({ ...prev, propertyProject: val }))}
                    showFilter={true}
                    showTabs={true}
                    tabs={viewTabs}
                    selectedTab={filters.propertyProjectTab}
                    onTabChange={val => setFilters(prev => ({ ...prev, propertyProjectTab: val }))}
                >
                    <PropertyProjectChart
                        selectedTimeframe={filters.propertyProject}
                        selectedType={filters.propertyProjectTab}
                        listingsData={dashboardApiData.listingsData}
                        isLoading={loading.listings}
                    />
                </DashboardCard>
            </div>

            {/* Agent SLA & Lead Accelerator Tools */}
            

            {/* Category Views & Active Subscriptions */}
            <div className='grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6'>
                <div className='lg:col-span-5'>
                    <DashboardCard
                        title={t("categoryViews")}
                        filterOptions={timeframeOptions}
                        selectedFilter={filters.categoryView}
                        onFilterChange={val => setFilters(prev => ({ ...prev, categoryView: val }))}
                        showFilter={true}
                        showTabs={false}
                    >
                        <CategoryViewChart
                            selectedTimeframe={filters.categoryView}
                            categoryData={dashboardApiData.mostViewedCategoryData}
                            isLoading={loading.categoryView}
                        />
                    </DashboardCard>
                </div>
                <div className='lg:col-span-7'>
                    <DashboardCard
                        title={t("activeSubscriptions")}
                        filterOptions={activePackageList || []}
                        selectedFilter={filters.activeSubscription}
                        onFilterChange={val => setFilters(prev => ({ ...prev, activeSubscription: val }))}
                        showFilter={activePackageList && activePackageList.length > 0}
                        showTabs={false}
                    >
                        <ActiveSubscriptions
                            selectedPlan={filters.activeSubscription}
                            activeSubscriptionsData={activeSubscriptionsData || []}
                            isLoading={loading.activeSubscriptions}
                        />
                    </DashboardCard>
                </div>
            </div>

            {/* Most Viewed Listings */}
            <div className="w-full">
                <DashboardCard
                    title={t("mostViewedListings")}
                    filterOptions={timeFrameOptionsForMostViewed}
                    selectedFilter={filters.mostViewed}
                    onFilterChange={val => setFilters(prev => ({ ...prev, mostViewed: val }))}
                    tabs={viewTabs}
                    selectedTab={filters.mostViewedTab}
                    onTabChange={val => setFilters(prev => ({ ...prev, mostViewedTab: val }))}
                    showFilter={true}
                    showTabs={true}
                >
                    <MostViewedListings
                        selectedTimeframe={filters.mostViewed}
                        selectedView={filters.mostViewedTab}
                        mostViewedData={dashboardApiData.mostViewedListingData}
                        isLoading={loading.mostViewed}
                    />
                </DashboardCard>
            </div>


            <div className='grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6'>
                <div className='lg:col-span-7'>
                    <DashboardCard
                        title={t("appointments")}
                        filterOptions={timeframeOptions}
                        selectedFilter={filters.appointments}
                        onFilterChange={val => setFilters(prev => ({ ...prev, appointments: val }))}
                        showFilter={true}
                        showTabs={false}
                    >
                        <RecentAppointments
                            appointmentData={dashboardApiData.appointmentsData || []}
                            selectedTimeframe={filters.appointments}
                            currentPage={appointmentCurrentPage}
                            onPageChange={handleAppointmentPageChange}
                            isLoading={loading.appointments}
                        />
                    </DashboardCard>
                </div>
                <div className='lg:col-span-5'>
                    <DashboardCard
                        title={t("messages")}
                        showFilter={false}
                        showTabs={false}
                        showActions={true}
                        actionLink='/agent/chat'
                        actionText='viewAllMessages'
                    >
                        <RecentChats
                            chatData={dashboardApiData?.chatData || []}
                            userId={userData?.id}
                            isLoading={loading.chats}
                        />
                    </DashboardCard>
                </div>
            </div>

            {/* Recently Added Properties */}
            <div className="grid-cols-1">
                <DashboardCard
                    title={t("recentlyPropertyAdded")}
                    showFilter={false}
                    showTabs={false}
                    showActions={true}
                    actionLink='/agent/properties'
                    actionText='viewAllListing'
                >
                    <RecentlyAddedProperties />
                </DashboardCard>
            </div>

            {/* Recently Added Projects */}
            <div className="grid-cols-1">
                <DashboardCard
                    title={t("recentlyProjectsAdded")}
                    showFilter={false}
                    showTabs={false}
                    showActions={true}
                    actionLink='/agent/projects'
                    actionText='viewAllListing'
                >
                    <RecentlyAddedProjects />
                </DashboardCard>
            </div>

        </div>
    );
};

export default NewAgentDashboard;