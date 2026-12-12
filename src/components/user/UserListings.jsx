import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import ImageWithPlaceholder from "@/components/image-with-placeholder/ImageWithPlaceholder";
import { BiMap, BiBuildingHouse } from "react-icons/bi";
import { FiEye } from "react-icons/fi";
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineEdit } from "react-icons/ai";
import { MdAutorenew, MdDeleteOutline, MdOutlineSell, MdRemoveRedEye } from "react-icons/md";
import { FaCrown, FaCheck } from "react-icons/fa";
import CustomLink from "../context/CustomLink";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from '@/components/ui/navigation-menu';
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { changePropertyStatusApi, changeProjectStatusApi, deletePropertyApi, deleteProjectApi, getAddedPropertiesApi, getUserProjectsApi, getPackagesApi, getPaymentSettingsApi, renewListingApi, sendMarketingBlastApi } from "@/api/apiRoutes";
import { Film, Megaphone, Rocket } from "lucide-react";
import MicroBoostModal from "../advertisement/MicroBoostModal";
import AiShortsCreatorModal from "../reels/AiShortsCreatorModal";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import { useTranslation } from "../context/TranslationContext";
import { renderStatusBadge, RejectionTooltip, useFormatPriceAbbreviated, handlePackageCheck, handleProjectAddCheck, handlePropertyAddCheck, formatExpiryDateLabel } from "@/utils/helperFunction";
import { getListingCurrencyCode, getListingCurrencySymbol } from "@/utils/listingCurrencyHelpers";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { exclamationIcon } from '@/assets/svg';
import CustomPagination from "@/components/ui/custom-pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger
} from "@/components/ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import ChangeStatusModal from '../agent/ChangeStatusModal';
import { Skeleton } from "@/components/ui/skeleton";
import { useSelector } from "react-redux";
import { PackageTypes } from '@/utils/checkPackages/packageTypes';
import { checkPackageAvailable } from '@/utils/checkPackages/checkPackage';
import PayAsYouGoModal from '@/components/modal/PayAsYouGoModal';
import PaymentSelectionModalWrapper from '@/components/modal/PaymentSelectionModalWrapper';
import NoDataFound from "../no-data-found/NoDataFound";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";

const EditReasonTooltip = ({ reason }) => {
    const [open, setOpen] = useState(false);
    return (
        <TooltipProvider>
            <Tooltip open={open} onOpenChange={setOpen}>
                <TooltipTrigger
                    asChild
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(true); }}
                >
                    <span className="cursor-help">
                        {exclamationIcon()}
                    </span>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs" onPointerDownOutside={() => setOpen(false)}>
                    <p className="text-sm">{reason}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};

const HorizontalCardLoadingSkeleton = ({ itemLength }) => (
    <div className="flex flex-col gap-4 w-full">
        {[...Array(Number(itemLength))].map((_, rowIndex) => (
            <div
                key={rowIndex}
                className="bg-card border border-border rounded-2xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4 shadow-soft-xs"
            >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                    <Skeleton className="h-[120px] w-[120px] rounded-xl shrink-0" />
                    <div className="flex flex-col gap-2 min-w-0 flex-1">
                        <Skeleton className="h-6 w-16 rounded-md" />
                        <Skeleton className="h-5 w-48 sm:w-64 max-w-full" />
                        <div className="flex items-center gap-2">
                            <Skeleton className="h-4 w-24" />
                            <div className="h-3 w-px bg-border" />
                            <Skeleton className="h-4 w-24" />
                            <div className="h-3 w-px bg-border" />
                            <Skeleton className="h-4 w-12" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between xl:justify-end gap-5 shrink-0 w-full xl:w-auto pt-3 xl:pt-0 border-t xl:border-t-0 border-border">
                    <div className="flex flex-col gap-2 items-start min-w-[110px]">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-7 w-24 rounded-md" />
                    </div>
                    <div className="flex flex-col gap-2 items-start min-w-[100px]">
                        <Skeleton className="h-3 w-16" />
                        <div className="flex items-center gap-2">
                            <Skeleton className="h-5 w-10 rounded-full" />
                            <Skeleton className="h-4 w-14" />
                        </div>
                    </div>
                    <div className="flex flex-col gap-2 items-start min-w-[90px]">
                        <Skeleton className="h-3 w-14" />
                        <Skeleton className="h-5 w-20" />
                    </div>
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-9 w-9 rounded-xl" />
                        <Skeleton className="h-9 w-9 rounded-xl" />
                        <Skeleton className="h-9 w-9 rounded-xl" />
                        <Skeleton className="h-9 w-9 rounded-xl" />
                    </div>
                </div>
            </div>
        ))}
    </div>
);

const formatDisplayValue = (value) => {
    if (value === null || value === undefined || value === "") return "-";

    return String(value)
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getLocationLabel = (item) => {
    const parts = [item?.address, item?.city, item?.state, item?.country].filter(Boolean);
    if (parts.length > 0) return parts.join(", ");
    if (item?.client_address) return item.client_address;
    if (item?.customer?.address) return item.customer.address;
    return "-";
};

const getListingImage = (item) => item?.title_image || item?.image || "";

const getListingTitle = (item) => item?.translated_title || item?.title || "-";

const getListingType = (item, activeTab) => {
    if (activeTab === "projects") {
        return formatDisplayValue(item?.type);
    }
    const raw = item?.property_type ?? item?.propery_type;
    if (raw === 0 || raw === "0" || raw === "sell" || raw === "Sell") return "Sell";
    if (raw === 1 || raw === "1" || raw === "rent" || raw === "Rent") return "Rent";
    if (raw === 2 || raw === "2" || raw === "sold" || raw === "Sold") return "Sold";
    if (raw === 3 || raw === "3" || raw === "rented" || raw === "Rented") return "Rented";
    return formatDisplayValue(raw);
};

const normalizeListing = (item, activeTab) => ({
    ...item,
    id: item?.id,
    slugId: item?.slug_id || item?.id,
    title: getListingTitle(item),
    image: getListingImage(item),
    type: getListingType(item, activeTab),
    location: getLocationLabel(item),
    propertyType: item?.category?.translated_name || item?.category?.category || "-",
    views: item?.total_click ?? item?.views ?? 0,
    adminStatus: formatDisplayValue(item?.request_status),
    statusActive: Number(item?.status) === 1 && item?.request_status !== "pending" && item?.request_status !== "rejected",
    price: item?.price !== null && item?.price !== undefined && item?.price !== "" ? item?.price : "-",
    requestStatus: item?.request_status,
    is_feature_available: item?.is_feature_available,
    property_type: item?.property_type ?? item?.propery_type ?? null,
    reject_reason: item?.reject_reason || null,
    edit_reason: item?.edit_reason || null,
    is_expired: item?.is_expired ?? 0,
    interestedUsers: item?.interested_users || [],
    categoryImage: item?.category?.image || "",
    expiry_date: item?.expiry_date || null,
});

const MyListings = () => {
    const t = useTranslation();
    const formatPriceAbbreviated = useFormatPriceAbbreviated();
    const router = useRouter();
    const isRtl = useSSRSafeIsRTL();
    const { lang } = router?.query;
    const activeTab = router?.query?.tab === "projects" ? "projects" : "properties";
    const isRouterReady = router.isReady;
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;
    const offset = (currentPage - 1) * itemsPerPage;
    // Status change modal state
    const [statusModalOpen, setStatusModalOpen] = useState(false);
    const [selectedListing, setSelectedListing] = useState(null);
    const [openMenuId, setOpenMenuId] = useState(null);
    const webSettings = useSelector((state) => state?.WebSetting?.data);
    const { formatPrice } = useFormatPrice();

    // Renew / pay as you go state
    const [showPayAsYouGoModal, setShowPayAsYouGoModal] = useState(false);
    const [payAsYouGoData, setPayAsYouGoData] = useState(null);
    const [paymentSettingsData, setPaymentSettingsData] = useState([]);
    const [showPaymentSelection, setShowPaymentSelection] = useState(false);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [pendingPayAsYouGoAction, setPendingPayAsYouGoAction] = useState(null);
    const [statusFilter, setStatusFilter] = useState('');
    const [propertyTypeFilter, setPropertyTypeFilter] = useState('');
    const [boostTarget, setBoostTarget] = useState(null);
    const [shortsTarget, setShortsTarget] = useState(null);
    const [blastingId, setBlastingId] = useState(null);

    const handleBlastToBuyers = async (propertyId) => {
        if (!propertyId || blastingId === propertyId) return;
        setBlastingId(propertyId);
        try {
            const res = await sendMarketingBlastApi({ property_id: propertyId, channel: "whatsapp" });
            if (!res?.error) {
                toast.success(res?.message || t("blastSentSuccess") || "Marketing blast queued for matching buyers!");
            } else {
                toast.error(res?.message || t("somethingWentWrong") || "Failed to send blast.");
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || t("somethingWentWrong") || "Failed to send blast.");
        } finally {
            setBlastingId(null);
        }
    };

    const handleOpenStatusModal = (item) => {
        setSelectedListing(item);
        setStatusModalOpen(true);
    };

    const handleInterestedUsers = (item) => {
        if (item?.slugId) {
            router.push(`/user/interested/${item.slugId}?lang=${lang || "en"}`);
        }
    };

    const handleFeatureClick = (e, itemId) => {
        e.preventDefault();
        handlePackageCheck(e, activeTab === "projects" ? "project_feature" : "property_feature", router, itemId, null, null, null, t, true);
    };

    const clearPayAsYouGoFlow = () => {
        setShowPayAsYouGoModal(false);
        setShowPaymentSelection(false);
        setPendingPayAsYouGoAction(null);
        setPayAsYouGoData(null);
    };

    const openPayAsYouGoFlow = async ({ actionType, listingId, listingType }) => {
        try {
            const packagesRes = await getPackagesApi();
            const payAsYouGoList = packagesRes?.pay_as_you_go || [];
            const listingPayAsYouGo = payAsYouGoList.find(
                (item) => item.type === listingType && item.status === 1
            );
            setPayAsYouGoData(listingPayAsYouGo || null);
        } catch (err) {
            console.error("Error fetching pay as you go data:", err);
            setPayAsYouGoData(null);
        }

        setPendingPayAsYouGoAction({ actionType, listingId, listingType });
        setShowPayAsYouGoModal(true);
    };

    const handlePostPaymentRenew = async () => {
        const pendingAction = pendingPayAsYouGoAction;
        if (!pendingAction?.listingId || !pendingAction?.actionType) return;

        try {
            if (pendingAction.actionType === "renew") {
                const res = await renewListingApi({ id: pendingAction.listingId, type: pendingAction.listingType });
                if (!res?.error) {
                    toast.success(t(res?.message) || t("renewed"));
                    listingsQuery.refetch();
                } else {
                    toast.error(t(res?.message) || t("somethingWentWrong"));
                }
                return;
            }
        } catch (error) {
            console.error("Error in renew listing after payment:", error);
            toast.error(t("somethingWentWrong"));
        } finally {
            clearPayAsYouGoFlow();
        }
    };

    const handleRenewListing = async (item) => {
        try {
            const listingType = activeTab === "projects" ? "project" : "property";
            const packageType = activeTab === "projects" ? PackageTypes.PROJECT_LIST : PackageTypes.PROPERTY_LIST;
            const isAvailable = await checkPackageAvailable(packageType);

            if (isAvailable) {
                const res = await renewListingApi({ id: item.id, type: listingType });
                if (!res?.error) {
                    toast.success(t(res?.message) || t("renewed"));
                    listingsQuery.refetch();
                } else {
                    toast.error(t(res?.message) || t("somethingWentWrong"));
                }
                return;
            }

            await openPayAsYouGoFlow({ actionType: "renew", listingId: item.id, listingType });
        } catch (error) {
            console.error("Error checking package for renew:", error);
            toast.error(t("somethingWentWrong"));
        }
    };

    useEffect(() => {
        const fetchPaymentSettings = async () => {
            try {
                const res = await getPaymentSettingsApi();
                if (!res?.error) setPaymentSettingsData(res?.data || []);
            } catch (err) {
                console.error("Error fetching payment settings:", err);
            }
        };

        fetchPaymentSettings();
    }, []);

    const listingsQuery = useQuery({
        queryKey: ["userListings", activeTab, currentPage, lang, statusFilter, propertyTypeFilter],
        enabled: isRouterReady,
        queryFn: async () => {
            const params = {
                limit: itemsPerPage.toString(),
                offset: offset.toString(),
                added_as: "user",
            };

            if (statusFilter && statusFilter.trim()) {
                params.request_status = statusFilter.trim();
            }

            if (activeTab === "properties" && propertyTypeFilter && propertyTypeFilter.trim()) {
                params.property_type = propertyTypeFilter.trim();
            }

            if (activeTab === "projects") {
                return await getUserProjectsApi(params);
            }

            return await getAddedPropertiesApi(params);
        },
        staleTime: 10 * 60_000,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        refetchOnMount: "always",
        retry: 3
    });

    const currentListings = (listingsQuery.data?.data || []).map((item) => normalizeListing(item, activeTab));
    const totalItems = Number(listingsQuery.data?.total) || 0;
    const isLoading = listingsQuery.isLoading || listingsQuery.isFetching;
    const showPagination = totalItems > itemsPerPage;

    const handleToggleStatus = (id) => {
        const currentItem = currentListings.find((item) => item.id === id);
        if (!currentItem) return;

        const nextStatus = currentItem.statusActive ? 0 : 1;

        const statusApi = activeTab === "projects" ? changeProjectStatusApi : changePropertyStatusApi;
        const statusPayload = activeTab === "projects"
            ? { project_id: id, status: nextStatus }
            : { property_id: id, status: nextStatus };

        statusApi(statusPayload)
            .then((response) => {
                if (!response?.error) {
                    toast.success(t(activeTab === "projects" ? "projectStatusUpdatedSuccessfully" : "statusUpdatedSuccessfully"));
                    listingsQuery.refetch();
                } else {
                    toast.error(t(response?.message) || t("somethingWentWrong"));
                }
            })
            .catch(() => {
                toast.error(t("somethingWentWrong"));
            });
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const handleTabChange = (tab) => {
        setCurrentPage(1);
        setStatusFilter('');
        setPropertyTypeFilter('');

        router.push(
            {
                pathname: router.pathname,
                query: {
                    ...router.query,
                    tab,
                },
            }
        );
    };

    const handleAddListing = (e) => {
        if (activeTab === "projects") {
            handleProjectAddCheck(e, router, t, true);
        } else if (activeTab === "properties") {
            handlePropertyAddCheck(e, router, t, true);
        }
    };

    const handleViewListing = (item) => {
        const targetPath = activeTab === "projects" ? "/my-project" : "/my-property";
        router.push(`${targetPath}/${item.slugId}?lang=${router.query?.lang || "en"}`);
    };

    const handleEditListing = (item) => {
        const targetPath = activeTab === "projects" ? "/user/edit-project" : "/user/edit-property";
        router.push(`${targetPath}/${item.slugId}?lang=${router.query?.lang || "en"}`);
    };

    const handleDeleteListing = (item) => {
        const isProjectListing = activeTab === "projects";

        Swal.fire({
            icon: "warning",
            title: t("areYouSure"),
            text: isProjectListing ? t("deleteProjectWarning") : t("youWantToDeleteProperty"),
            showCancelButton: true,
            confirmButtonText: t("yesDelete") || t("delete"),
            cancelButtonText: t("cancel"),
            customClass: {
                confirmButton: "Swal-confirm-buttons",
                cancelButton: "Swal-cancel-buttons",
            },
        }).then(async (result) => {
            if (!result.isConfirmed) return;

            try {
                const response = isProjectListing
                    ? await deleteProjectApi({ id: item.id })
                    : await deletePropertyApi({ id: item.id });

                if (!response?.error) {
                    toast.success(t(response?.message) || t("deletedSuccessfully"));
                    listingsQuery.refetch();
                } else {
                    toast.error(t(response?.message) || t("somethingWentWrong"));
                }
            } catch (error) {
                toast.error(t(error?.message) || t("somethingWentWrong"));
            }
        });
    };


    const handleSubmitListingForApproval = (item) => {
        handleEditListing(item);
    };

    return (
        <div className="flex flex-col rounded-2xl border border-border w-full h-full bg-card text-card-foreground shadow-card overflow-auto">
            <div className="flex flex-col items-center gap-4 p-5 sm:p-6 border-b border-border lg:flex-row lg:items-center lg:justify-between">
                <h1 className="text-xl font-bold text-foreground">
                    {activeTab === "properties" ? t("myProperties") : t("myProjects")}
                </h1>
                <div className="w-full lg:w-fit flex flex-col sm:flex-row flex-wrap sm:items-center gap-3">
                    {/* Status Filter */}
                    <Select value={statusFilter} onValueChange={(value) => {
                        setStatusFilter(value);
                        setCurrentPage(1);
                    }}>
                        <SelectTrigger className="w-full sm:w-[150px] text-foreground bg-background border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <SelectValue placeholder={t("status")} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value=" ">{t("all")}</SelectItem>
                            <SelectItem value="approved">{t("approved")}</SelectItem>
                            <SelectItem value="rejected">{t("rejected")}</SelectItem>
                            <SelectItem value="pending">{t("pending")}</SelectItem>
                            <SelectItem value="expired">{t("expired")}</SelectItem>
                            <SelectItem value="draft">{t("draft")}</SelectItem>
                        </SelectContent>
                    </Select>

                    {/* Property Type Filter */}
                    {activeTab === "properties" && (
                        <Select value={propertyTypeFilter} onValueChange={(value) => {
                            setPropertyTypeFilter(value);
                            setCurrentPage(1);
                        }}>
                            <SelectTrigger className="w-full sm:w-[150px] text-foreground bg-background border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                <SelectValue placeholder={t("propertyType")} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value=" ">{t("all")}</SelectItem>
                                <SelectItem value="0">{t("sell")}</SelectItem>
                                <SelectItem value="1">{t("rent")}</SelectItem>
                                <SelectItem value="2">{t("sold")}</SelectItem>
                                <SelectItem value="3">{t("rented")}</SelectItem>
                            </SelectContent>
                        </Select>
                    )}

                    <button type="button" onClick={handleAddListing} className="px-4 py-2 primaryBg text-white font-semibold text-sm sm:text-base rounded-xl cursor-pointer transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        {activeTab === "projects" ? t("addProject") : t("addProperty")}
                    </button>
                    <div className="w-full flex items-center justify-between sm:w-fit gap-1 rounded-xl border border-border bg-muted p-1.5">
                        <button
                            type="button"
                            onClick={() => handleTabChange("properties")}
                            aria-pressed={activeTab === "properties"}
                            className={`w-full sm:w-fit rounded-lg px-3 py-1.5 text-sm sm:text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeTab === "properties" ? "primaryBg text-white shadow-soft-xs" : "text-foreground hover:bg-card"}`}
                        >
                            {t("properties")}
                        </button>
                        <button
                            type="button"
                            onClick={() => handleTabChange("projects")}
                            aria-pressed={activeTab === "projects"}
                            className={`w-full sm:w-fit rounded-lg px-3 py-1.5 text-sm sm:text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeTab === "projects" ? "primaryBg text-white shadow-soft-xs" : "text-foreground hover:bg-card"}`}
                        >
                            {t("projects")}
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-4 h-full">
                <div className="hidden lg:flex flex-col gap-4 bg-card p-4 md:p-6 overflow-x-auto overflow-y-visible">
                    {isLoading ? (
                        <HorizontalCardLoadingSkeleton itemLength={itemsPerPage} />
                    ) : currentListings?.length === 0 ? (
                        <NoDataFound title={activeTab === "projects" ? t("noProjectsFoundTitle") : t("noPropertiesFoundTitle")} description={activeTab === "projects" ? t("noProjectsFoundDescription") : t("noPropertiesFoundDescription")} />
                    ) : (
                        <div className="flex flex-col gap-4">
                            {currentListings.map((item) => {
                                const canFeature = item.requestStatus !== "pending" && Boolean(item?.is_feature_available);
                                const canChangeStatus = activeTab === "properties" && item.requestStatus !== "pending" && item.statusActive && item?.property_type !== "sold" && item?.type !== "Sold" && item?.property_type !== 2 && item?.property_type !== "2";
                                const isExpired = item.is_expired === 1;
                                const hasInterestedUsers = item.slugId && item.interestedUsers?.length > 0;
                                const hasMoreActions = isExpired || canFeature || canChangeStatus || hasInterestedUsers;
                                const isRent = item?.property_type === 1 || item?.property_type === "1" || item?.property_type === "rent" || item?.type === "Rent";

                                return (
                                    <div
                                        key={item.id}
                                        className="bg-card border border-border rounded-2xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4 hover:shadow-card-hover transition-shadow"
                                    >
                                        {/* Left section: Thumbnail + Details */}
                                        <div className="flex items-center gap-4 min-w-0 flex-1">
                                            <div
                                                className="w-[120px] h-[120px] rounded-xl overflow-hidden shrink-0 cursor-pointer border border-border/60"
                                                onClick={() => handleViewListing(item)}
                                            >
                                                <ImageWithPlaceholder
                                                    src={item.image}
                                                    alt={item.title}
                                                    className="w-full h-full"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-2 min-w-0 flex-1 justify-center">
                                                <div className="w-fit">
                                                    <span className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${item.type === "Sell" ? "primarySellBg primarySellText" : item.type === "Rent" ? "primaryRentBg primaryRentText" : "premiumBgColor primaryRentText"}`}>
                                                        {item.type}
                                                    </span>
                                                </div>
                                                <h3
                                                    onClick={() => handleViewListing(item)}
                                                    className="text-base font-bold text-foreground truncate hover:primaryColor cursor-pointer transition-colors"
                                                    title={item.title}
                                                >
                                                    {item.title}
                                                </h3>
                                                <div className="flex items-center flex-wrap gap-2 text-xs text-muted-foreground">
                                                    <div className="flex items-center gap-1 min-w-0">
                                                        <BiMap size={15} className="shrink-0" />
                                                        <span className="truncate max-w-[150px] sm:max-w-[200px]" title={item.location}>{item.location}</span>
                                                    </div>
                                                    <div className="h-3 w-px bg-border shrink-0" />
                                                    <div className="flex items-center gap-1 shrink-0">
                                                        <BiBuildingHouse size={15} className="shrink-0" />
                                                        <span>{t("category") || t("propertyType")}: {item.propertyType}</span>
                                                    </div>
                                                    <div className="h-3 w-px bg-border shrink-0" />
                                                    <div className="flex items-center gap-1 shrink-0">
                                                        <FiEye size={15} className="shrink-0" />
                                                        <span>{item.views}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right section: Admin Status, Property Status, Price, Expiry Date, Interested Users, Actions */}
                                        <div className="flex items-center justify-between xl:justify-end gap-5 shrink-0 pt-3 xl:pt-0 border-t xl:border-t-0 border-border">
                                            {/* Admin Status */}
                                            <div className="flex flex-col gap-1.5 items-start min-w-[110px]">
                                                <span className="text-xs font-medium text-muted-foreground">{t("adminStatus")}</span>
                                                <div className="flex items-center gap-1.5">
                                                    {renderStatusBadge(item.requestStatus, t)}
                                                    {item.requestStatus === "rejected" && <RejectionTooltip reason={item?.reject_reason?.reason} t={t} />}
                                                    {item?.edit_reason && <EditReasonTooltip reason={item.edit_reason} />}
                                                </div>
                                            </div>

                                            {/* Property Status */}
                                            <div className="flex flex-col gap-1.5 items-start min-w-[100px]">
                                                <span className="text-xs font-medium text-muted-foreground">{t("status")}</span>
                                                <div className="flex items-center gap-1.5">
                                                    <Switch
                                                        checked={item.statusActive}
                                                        onCheckedChange={() => handleToggleStatus(item.id)}
                                                        disabled={item.requestStatus === "draft" || item.requestStatus === "pending" || item.requestStatus === "rejected" || item.is_expired === 1}
                                                        className={`${item.statusActive ? "!primaryBg" : "!bg-muted-foreground/40"} rounded-[100px] h-4 w-8 transition-colors duration-300 sm:h-5 sm:w-10 [&>span]:h-2.5 [&>span]:w-2.5 ${isRtl ? "data-[state=checked]:[&>span]:-translate-x-4" : "data-[state=checked]:[&>span]:translate-x-4"} sm:[&>span]:h-3.5 sm:[&>span]:w-3.5 ${isRtl ? "sm:data-[state=checked]:[&>span]:-translate-x-5" : "sm:data-[state=checked]:[&>span]:translate-x-5"}`}
                                                    />
                                                    <span className={`text-xs sm:text-sm ${item.statusActive ? "primaryColor" : "text-muted-foreground"} capitalize font-medium`}>
                                                        {item.statusActive ? t("active") : t("deactive")}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Price */}
                                            <div className="flex flex-col gap-1.5 items-start min-w-[90px]">
                                                <span className="text-xs font-medium text-muted-foreground">{t("price")}</span>
                                                {item?.price !== "-" ? (
                                                    <div className="flex items-center font-bold text-base primaryColor">
                                                        <span>{formatPrice(item.price, getListingCurrencyCode(item), getListingCurrencySymbol(item))}</span>
                                                        <span className="text-xs leading-none truncate font-normal ms-0.5">{isRent && item?.rentduration ? "/ " + t(item?.rentduration?.toLowerCase()) : ""}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm font-medium text-muted-foreground">-</span>
                                                )}
                                            </div>

                                            {/* Expiry Date */}
                                            {item.expiry_date && (
                                                <div className="flex flex-col gap-1.5 items-start min-w-[95px]">
                                                    <span className="text-xs font-medium text-muted-foreground">{t("expiryDate")}</span>
                                                    <span className="text-xs sm:text-sm font-medium text-muted-foreground text-nowrap">
                                                        {formatExpiryDateLabel(item.expiry_date, t)}
                                                    </span>
                                                </div>
                                            )}

                                            {/* Interested Users */}
                                            {item.interestedUsers?.length > 0 && (
                                                <div className="flex flex-col gap-1.5 items-start min-w-[90px]">
                                                    <span className="text-xs font-medium text-muted-foreground">{t("interestedUsers")}</span>
                                                    <CustomLink href={`/user/interested/${item.slugId}?lang=${lang || "en"}`} className="flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full">
                                                        <div className="flex overflow-hidden">
                                                            {item.interestedUsers.slice(0, 3).map((user) => (
                                                                <Avatar key={user?.id} className="h-6 w-6 border border-card">
                                                                    <AvatarImage src={user?.profile || ""} alt={user?.name || "User"} />
                                                                    <AvatarFallback>{user?.name ? user?.name?.charAt(0) : "U"}</AvatarFallback>
                                                                </Avatar>
                                                            ))}
                                                            {item.interestedUsers.length > 3 && (
                                                                <div className="flex h-6 w-6 items-center justify-center rounded-full border border-card bg-muted text-foreground text-[10px] font-medium">
                                                                    +{item.interestedUsers.length - 3}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </CustomLink>
                                                </div>
                                            )}

                                            {/* Actions */}
                                            <div className="flex items-center gap-2 shrink-0">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-400 hover:bg-sky-500/20 h-9 w-9 p-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                    onClick={() => handleViewListing(item)}
                                                    title={t("view")}
                                                >
                                                    <MdRemoveRedEye className="h-4 w-4" />
                                                </Button>

                                                {item.request_status === "draft" && (
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="primaryBg text-white hover:primaryBg hover:opacity-90 h-9 w-9 p-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                        onClick={() => handleSubmitListingForApproval(item)}
                                                        title={t("continueDraft") || t("edit")}
                                                    >
                                                        <FaCheck className="h-4 w-4 text-white" />
                                                    </Button>
                                                )}

                                                {item.requestStatus !== "pending" && item?.property_type !== "rented" && item?.property_type !== "sold" && item?.type !== "Rented" && item?.type !== "Sold" && item.is_expired !== 1 && (
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 h-9 w-9 p-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                        onClick={() => handleEditListing(item)}
                                                        title={t("edit")}
                                                    >
                                                        <AiOutlineEdit className="h-4 w-4" />
                                                    </Button>
                                                )}

                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="bg-destructive/10 text-destructive hover:bg-destructive/20 h-9 w-9 p-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                    onClick={() => handleDeleteListing(item)}
                                                    title={t("delete")}
                                                >
                                                    <MdDeleteOutline className="h-4 w-4" />
                                                </Button>

                                                {hasMoreActions && (
                                                    <DropdownMenu modal={false} open={openMenuId === `desktop-${item.id}`} onOpenChange={(open) => setOpenMenuId(open ? `desktop-${item.id}` : null)}>
                                                        <DropdownMenuTrigger asChild>
                                                            <button
                                                                type="button"
                                                                className="primaryRentBg primaryRentText hover:opacity-90 h-9 w-9 p-0 rounded-xl flex items-center justify-center cursor-pointer transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                                aria-label="More actions"
                                                            >
                                                                <BsThreeDotsVertical className="h-4 w-4" />
                                                            </button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-48 bg-popover text-popover-foreground shadow-lg border border-border rounded-xl p-1 z-50">
                                                            {isExpired ? (
                                                                <DropdownMenuItem
                                                                    className="rtl:text-start px-3 py-2 flex items-center gap-2 text-sm cursor-pointer hover:primaryBgLight hover:primaryColor rounded-lg"
                                                                    onClick={() => handleRenewListing(item)}
                                                                >
                                                                    <MdAutorenew className="h-4 w-4" />
                                                                    <span>{t("renewListing")}</span>
                                                                </DropdownMenuItem>
                                                            ) : (
                                                                <>
                                                                    {hasInterestedUsers && (
                                                                        <DropdownMenuItem
                                                                            className="rtl:text-start px-3 py-2 flex items-center gap-2 text-sm cursor-pointer hover:primaryBgLight hover:primaryColor rounded-lg"
                                                                            onClick={() => handleInterestedUsers(item)}
                                                                        >
                                                                            <FiEye className="h-4 w-4" />
                                                                            <span>{t("interestedUsers")}</span>
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    {canFeature && (
                                                                        <DropdownMenuItem
                                                                            className="rtl:text-start px-3 py-2 flex items-center gap-2 text-sm cursor-pointer hover:primaryBgLight hover:primaryColor rounded-lg"
                                                                            onClick={(e) => handleFeatureClick(e, item?.id)}
                                                                        >
                                                                            <FaCrown className="h-4 w-4" />
                                                                            <span>{t("featured")}</span>
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    {canChangeStatus && (
                                                                        <DropdownMenuItem
                                                                            className="rtl:text-start px-3 py-2 flex items-center gap-2 text-sm cursor-pointer hover:primaryBgLight hover:primaryColor rounded-lg"
                                                                            onClick={() => handleOpenStatusModal(item)}
                                                                        >
                                                                            <MdOutlineSell className="h-4 w-4" />
                                                                            <span>{t("changeStatus")}</span>
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    {activeTab === "properties" && (
                                                                        <>
                                                                            <DropdownMenuItem
                                                                                className="rtl:text-start px-3 py-2 flex items-center gap-2 text-sm cursor-pointer hover:primaryBgLight hover:primaryColor rounded-lg"
                                                                                onClick={() => setBoostTarget(item)}
                                                                            >
                                                                                <Rocket className="h-4 w-4" />
                                                                                <span>{t("boostListing") || "Boost Listing"}</span>
                                                                            </DropdownMenuItem>
                                                                            <DropdownMenuItem
                                                                                className="rtl:text-start px-3 py-2 flex items-center gap-2 text-sm cursor-pointer hover:primaryBgLight hover:primaryColor rounded-lg"
                                                                                onClick={() => setShortsTarget(item)}
                                                                            >
                                                                                <Film className="h-4 w-4" />
                                                                                <span>{t("generateAiShort") || "Generate AI Short"}</span>
                                                                            </DropdownMenuItem>
                                                                            <DropdownMenuItem
                                                                                className="rtl:text-start px-3 py-2 flex items-center gap-2 text-sm cursor-pointer hover:primaryBgLight hover:primaryColor rounded-lg"
                                                                                onClick={() => handleBlastToBuyers(item?.id)}
                                                                            >
                                                                                <Megaphone className="h-4 w-4" />
                                                                                <span>{blastingId === item?.id ? (t("sending") || "Sending...") : (t("blastToBuyers") || "Blast to Buyers")}</span>
                                                                            </DropdownMenuItem>
                                                                        </>
                                                                    )}
                                                                </>
                                                            )}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {showPagination && (
                        <CustomPagination
                            className="border-t !border-b-0 !border-x-0 mt-2"
                            currentPage={currentPage}
                            totalItems={totalItems}
                            itemsPerPage={itemsPerPage}
                            onPageChange={handlePageChange}
                            isLoading={isLoading}
                            translations={{
                                showing: t("showing"),
                                to: t("to"),
                                of: t("of"),
                                entries: t("entries"),
                            }}
                        />
                    )}
                </div>
            </div>

            <div className="p-4 flex flex-col gap-6 mt-2 lg:hidden">
                {isLoading ? Array.from({ length: itemsPerPage }).map((_, index) => (
                    <div key={index} className="h-[360px] rounded-2xl border border-border animate-pulse bg-muted/50" />
                )) : currentListings.map((item) => {
                    const canFeature = item.requestStatus !== "pending" && Boolean(item?.is_feature_available);
                    const canChangeStatus = activeTab === "properties" && item.requestStatus !== "pending" && item.statusActive && item?.property_type !== "sold" && item?.type !== "Sold" && item?.property_type !== 2 && item?.property_type !== "2";
                    const isExpired = item.is_expired === 1;
                    const hasInterestedUsers = item.slugId && item.interestedUsers?.length > 0;
                    const hasMoreActions = isExpired || canFeature || canChangeStatus || hasInterestedUsers;
                    const isRent = item?.property_type === 1 || item?.property_type === "1" || item?.property_type === "rent" || item?.type === "Rent";

                    return (
                        <div key={item.id} className="flex flex-col gap-2.5 items-start justify-start lg:items-center lg:justify-between p-4 rounded-2xl border border-border bg-card shadow-soft-xs hover:shadow-card-hover transition-shadow">
                            <div className="flex w-full items-center xl:gap-4">
                                <div className="flex justify-between w-full border-b border-border/60 pb-2.5">
                                    <p className="flex flex-col text-sm text-muted-foreground">
                                        {activeTab === "projects" ? t("projects") : t("property")}
                                    </p>
                                    <div className="flex flex-col items-end justify-end lg:items-start">
                                        <div className="flex w-[80px] h-[80px] lg:w-[120px] lg:h-[120px] shrink-0 rounded-xl overflow-hidden border border-border/60">
                                            <ImageWithPlaceholder
                                                src={item.image}
                                                alt={item.title}
                                                width={120}
                                                height={120}
                                                className="w-full h-full object-cover" />
                                        </div>
                                        <h3 className="text-base font-bold text-foreground text-end mt-1.5">{item.title}</h3>
                                    </div>
                                </div>
                            </div>

                            <div className="flex w-full justify-between items-center pb-2 border-b border-border/60">
                                <p className="text-sm text-muted-foreground">{activeTab === "projects" ? t("type") : t("rentSale")}</p>
                                <span className={`px-3 py-0.5 rounded-lg text-sm font-semibold ${item.type === "Sell" ? "primarySellBg primarySellText" : item.type === "Rent" ? "primaryRentBg primaryRentText" : "premiumBgColor primaryRentText"}`}>
                                    {item.type}
                                </span>
                            </div>
                            <div className="flex flex-col gap-2 text-sm text-foreground w-full">
                                <div className="flex justify-between items-center pb-2 border-b border-border/60">
                                    <p className="text-sm text-muted-foreground">{t("location")}</p>
                                    <div className="flex items-center gap-1">
                                        <BiMap size={16} className="text-muted-foreground shrink-0" />
                                        <span className="truncate max-w-[200px]" title={item.location}>{item.location}</span>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center pb-2 border-b border-border/60">
                                    <p className="text-muted-foreground text-sm">{t("category") || t("propertyType")}:</p>
                                    <span>{item.propertyType}</span>
                                </div>
                                <div className="flex justify-between items-center pb-2 border-b border-border/60">
                                    <p className="text-muted-foreground text-sm">{t("views")}:</p>
                                    <div className="flex items-center gap-1">
                                        <FiEye size={16} className="text-muted-foreground shrink-0" />
                                        <span>{item.views}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col justify-center gap-2 w-full">
                                <div className="flex justify-between items-center pb-2 border-b border-border/60">
                                    <span className="text-sm font-medium text-muted-foreground">{t("adminStatus")}</span>
                                    <div className="flex justify-start items-center gap-2">
                                        {renderStatusBadge(item.requestStatus, t)}
                                        {item.requestStatus === 'rejected' && <RejectionTooltip reason={item?.reject_reason?.reason} t={t} />}
                                        {item?.edit_reason && <EditReasonTooltip reason={item.edit_reason} />}
                                    </div>
                                </div>

                                <div className="flex justify-between items-center pb-2 border-b border-border/60">
                                    <span className="text-sm font-medium text-muted-foreground">{t("status")}</span>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Switch
                                            checked={item.statusActive}
                                            onCheckedChange={() => handleToggleStatus(item.id)}
                                            disabled={item.requestStatus === "draft" || item.requestStatus === "pending" || item.requestStatus === "rejected" || item.is_expired === 1}
                                            className={`${item.statusActive ? "!primaryBg" : "!bg-muted-foreground/40"} rounded-[100px] h-4 w-8 transition-colors duration-300 sm:h-5 sm:w-10 [&>span]:h-2.5 [&>span]:w-2.5 ${isRtl ? "data-[state=checked]:[&>span]:-translate-x-4" : "data-[state=checked]:[&>span]:translate-x-4"} sm:[&>span]:h-3 sm:[&>span]:w-3 ${isRtl ? "sm:data-[state=checked]:[&>span]:-translate-x-5" : "sm:data-[state=checked]:[&>span]:translate-x-5"}`}
                                        />
                                        <span className={`text-sm ${item.statusActive ? "primaryColor" : "text-muted-foreground"} capitalize whitespace-nowrap font-medium`}>
                                            {item.statusActive ? t("active") : t("deactive")}
                                        </span>
                                    </div>
                                </div>

                                {item?.price !== "-" && (
                                    <div className="flex justify-between items-center pb-2 border-b border-border/60">
                                        <span className="text-sm font-medium text-muted-foreground">{t("price")}</span>
                                        <div className="flex items-center font-bold text-base primaryColor">
                                            <span>{formatPrice(item.price, getListingCurrencyCode(item), getListingCurrencySymbol(item))}</span>
                                            <span className="text-xs leading-none truncate font-normal ms-0.5">
                                                {isRent && item?.rentduration ? "/ " + t(item?.rentduration?.toLowerCase()) : ""}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {item.expiry_date && (
                                    <div className="flex justify-between items-center pb-2 border-b border-border/60">
                                        <span className="text-sm font-medium text-muted-foreground">{t("expiryDate")}</span>
                                        <span className="text-sm font-medium text-muted-foreground">
                                            {formatExpiryDateLabel(item.expiry_date, t)}
                                        </span>
                                    </div>
                                )}

                                {item.interestedUsers?.length > 0 && (
                                    <div className="flex justify-between items-center pb-2 border-b border-border/60">
                                        <span className="text-sm font-medium text-muted-foreground">{t("interestedUsers")}</span>
                                        <CustomLink href={`/user/interested/${item.slugId}?lang=${lang || "en"}`} className="flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
                                            <span className="text-sm font-semibold primaryColor underline">
                                                {item.interestedUsers.length} {t("users")}
                                            </span>
                                        </CustomLink>
                                    </div>
                                )}

                                <div className="flex justify-between items-center pt-1">
                                    <p className="items-center justify-center text-sm text-muted-foreground">{t("actions")}:</p>
                                    <div className="flex gap-2 items-center">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-400 hover:bg-sky-500/20 h-8 w-8 p-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                            onClick={() => handleViewListing(item)}
                                            title={t("view")}
                                        >
                                            <MdRemoveRedEye className="h-4 w-4" />
                                        </Button>

                                        {item.request_status === "draft" && (
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="primaryBg text-white hover:primaryBg hover:opacity-90 h-8 w-8 p-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                onClick={() => handleSubmitListingForApproval(item)}
                                                title={t("continueDraft") || t("edit")}
                                            >
                                                <FaCheck className="h-4 w-4 text-white" />
                                            </Button>
                                        )}

                                        {item.requestStatus !== "pending" && item?.property_type !== "rented" && item?.property_type !== "sold" && item?.type !== "Rented" && item?.type !== "Sold" && item.is_expired !== 1 && (
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 h-8 w-8 p-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                onClick={() => handleEditListing(item)}
                                                title={t("edit")}
                                            >
                                                <AiOutlineEdit className="h-4 w-4" />
                                            </Button>
                                        )}

                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="bg-destructive/10 text-destructive hover:bg-destructive/20 h-8 w-8 p-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                            onClick={() => handleDeleteListing(item)}
                                            title={t("delete")}
                                        >
                                            <MdDeleteOutline className="h-4 w-4" />
                                        </Button>

                                        {hasMoreActions && (
                                            <DropdownMenu modal={false} open={openMenuId === `mobile-${item.id}`} onOpenChange={(open) => setOpenMenuId(open ? `mobile-${item.id}` : null)}>
                                                <DropdownMenuTrigger asChild>
                                                    <button
                                                        type="button"
                                                        className="primaryRentBg primaryRentText hover:opacity-90 h-8 w-8 p-0 rounded-xl flex items-center justify-center cursor-pointer transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                        aria-label="More actions"
                                                    >
                                                        <BsThreeDotsVertical className="h-4 w-4" />
                                                    </button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-44 bg-popover text-popover-foreground shadow-lg border border-border rounded-xl p-1 z-50">
                                                    {isExpired ? (
                                                        <DropdownMenuItem
                                                            className='rtl:text-start px-3 py-2 flex items-center gap-2 text-sm cursor-pointer hover:primaryBgLight hover:primaryColor rounded-lg'
                                                            onClick={() => handleRenewListing(item)}
                                                        >
                                                            <MdAutorenew className="h-4 w-4" />
                                                            <span>{t("renewListing")}</span>
                                                        </DropdownMenuItem>
                                                    ) : (
                                                        <>
                                                            {hasInterestedUsers && (
                                                                <DropdownMenuItem
                                                                    className="rtl:text-start px-3 py-2 flex items-center gap-2 text-sm cursor-pointer hover:primaryBgLight hover:primaryColor rounded-lg"
                                                                    onClick={() => handleInterestedUsers(item)}
                                                                >
                                                                    <FiEye className="h-4 w-4" />
                                                                    <span>{t("interestedUsers")}</span>
                                                                </DropdownMenuItem>
                                                            )}
                                                            {canFeature && (
                                                                <DropdownMenuItem
                                                                    onClick={(e) => handleFeatureClick(e, item?.id)}
                                                                    className='rtl:text-start px-3 py-2 flex items-center gap-2 text-sm cursor-pointer hover:primaryBgLight hover:primaryColor rounded-lg'
                                                                >
                                                                    <FaCrown className="h-4 w-4" />
                                                                    <span>{t("featured")}</span>
                                                                </DropdownMenuItem>
                                                            )}
                                                            {canChangeStatus && (
                                                                <DropdownMenuItem
                                                                    className='rtl:text-start px-3 py-2 flex items-center gap-2 text-sm cursor-pointer hover:primaryBgLight hover:primaryColor rounded-lg'
                                                                    onClick={() => handleOpenStatusModal(item)}
                                                                >
                                                                    <MdOutlineSell className="h-4 w-4" />
                                                                    <span>{t("changeStatus")}</span>
                                                                </DropdownMenuItem>
                                                            )}
                                                        </>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {selectedListing && (
                <ChangeStatusModal
                    open={statusModalOpen}
                    onOpenChange={setStatusModalOpen}
                    propertyId={selectedListing.id}
                    propertyType={selectedListing.property_type}
                    onStatusChanged={() => listingsQuery.refetch()}
                />
            )}

            <PayAsYouGoModal
                isOpen={showPayAsYouGoModal}
                onClose={clearPayAsYouGoFlow}
                payAsYouGoData={payAsYouGoData}
                onContinuePayment={() => setShowPaymentSelection(true)}
                onViewMorePlans={() => {
                    clearPayAsYouGoFlow();
                    router.push(`/subscription-plan?lang=${lang || "en"}`);
                }}
                isProcessing={paymentLoading}
                isProject={activeTab === "projects"}
            />

            <PaymentSelectionModalWrapper
                payAsYouGoData={payAsYouGoData}
                paymentSettingsData={paymentSettingsData}
                showPaymentSelection={showPaymentSelection}
                setShowPaymentSelection={setShowPaymentSelection}
                paymentLoading={paymentLoading}
                setPaymentLoading={setPaymentLoading}
                router={router}
                websettings={webSettings}
                onPaymentSuccess={handlePostPaymentRenew}
                onPaymentFailed={clearPayAsYouGoFlow}
            />

            <MicroBoostModal
                isOpen={Boolean(boostTarget)}
                onClose={() => setBoostTarget(null)}
                property={boostTarget}
                onSuccess={() => listingsQuery.refetch()}
            />
            <AiShortsCreatorModal
                isOpen={Boolean(shortsTarget)}
                onClose={() => setShortsTarget(null)}
                property={shortsTarget}
            />
        </div>
    )
}

export default MyListings