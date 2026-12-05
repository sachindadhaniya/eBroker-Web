import { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/router";
import { useQuery } from "@tanstack/react-query";
import { BiChevronLeft, BiChevronRight } from "react-icons/bi";
import { useTranslation } from "../context/TranslationContext";
import { getUserAppointmentsApi, updateAppointmentStatusApi } from "@/api/apiRoutes";
import { Skeleton } from "@/components/ui/skeleton";
import NoDataFound from "../no-data-found/NoDataFound";
import SomethingWentWrong from "../error/SomethingWentWrong";
import AppointmentTableRow from "../agent/AppointmentTableRow";
import AppointmentActionModal from "../reusable-components/appointment/AppointmentActionModal";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

const formatDisplayValue = (value) => {
    if (!value) return "-";

    return String(value)
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

const parseAppointmentDate = (value) => {
    if (!value) return null;

    const parsed = new Date(String(value).replace(" ", "T"));
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const formatAppointmentDate = (value) => {
    const parsedDate = parseAppointmentDate(value);
    if (!parsedDate) return formatDisplayValue(value);

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(parsedDate);
};

const getAppointmentDateLabel = (appointment) => formatAppointmentDate(appointment?.date || appointment?.start_at);

const AppointmentCardSkeleton = () => (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-card">
        <div className="flex flex-row items-start gap-[30px]">
            <div className="flex flex-1 items-center gap-3 lg:max-w-[450px] xl:max-w-[650px]">
                <Skeleton className="h-[48px] w-[48px] shrink-0 rounded-[8px]" />
                <div className="flex flex-col gap-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-5 w-56 max-w-full" />
                    <Skeleton className="h-3 w-32" />
                </div>
            </div>

            <div className="hidden flex-col gap-2 md:flex">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-5 w-24" />
            </div>

            <div className="hidden flex-col gap-2 md:flex">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-28" />
            </div>

            <div className="hidden flex-col gap-2 md:flex">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-7 w-24 rounded-[4px]" />
            </div>
        </div>

        <Skeleton className="h-14 w-full rounded-[8px]" />
    </div>
);

const AppointmentListSkeleton = ({ itemLength }) => (
    <div className="flex flex-col gap-6">
        <div className="primaryBackgroundBg rounded-md px-4 py-2">
            <Skeleton className="h-4 w-48 bg-white/60" />
        </div>

        <div className="hidden lg:flex flex-col gap-4">
            {Array.from({ length: itemLength }).map((_, index) => (
                <AppointmentCardSkeleton key={index} />
            ))}
        </div>

        <div className="flex flex-col gap-6 lg:hidden">
            {Array.from({ length: itemLength }).map((_, index) => (
                <div key={index} className="flex flex-col gap-2 rounded-[12px] border newBorderColor bg-white p-4">
                    <div className="flex items-center gap-4">
                        <Skeleton className="h-20 w-20 shrink-0 rounded-[8px]" />
                        <div className="flex flex-1 flex-col gap-2">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-5 w-40 max-w-full" />
                            <Skeleton className="h-3 w-28" />
                            <Skeleton className="h-3 w-36" />
                        </div>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-28" />
                    </div>
                    <div className="flex justify-between border-b pb-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                    <div className="flex justify-between border-b pb-2">
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-7 w-24 rounded-[4px]" />
                    </div>
                </div>
            ))}
        </div>
    </div>
);

// Group appointments by date
const groupByDate = (items) => {
    return items.reduce((acc, item) => {
        if (!acc[item.date]) acc[item.date] = [];
        acc[item.date].push(item);
        return acc;
    }, {});
};

const UserAppointments = () => {
    const t = useTranslation();
    const [currentPage, setCurrentPage] = useState(1);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);
    const router = useRouter();
    const itemsPerPage = 4;
    const activeTab = router.query.tab === "previous" ? "previous" : "upcoming";
    const [statusFilter, setStatusFilter] = useState(" ");
    const [meetingTypeFilter, setMeetingTypeFilter] = useState(" ");

    const appointmentsQuery = useQuery({
        queryKey: ["userAppointments", activeTab, currentPage, itemsPerPage, statusFilter, meetingTypeFilter],
        queryFn: async () => {
            const response = await getUserAppointmentsApi({
                limit: itemsPerPage,
                offset: (currentPage - 1) * itemsPerPage,
                date_filter: activeTab,
                status: statusFilter,
                meeting_type: meetingTypeFilter,
            });

            return response || {};
        },
        staleTime: 60_00_000, // 10 minutes
        refetchOnReconnect: false,
        refetchOnMount: false,
        refetchOnWindowFocus: false,

    });

    const appointments = appointmentsQuery.data?.data || [];
    const totalItems = appointmentsQuery.data?.total || 0;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const startIndex = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const groupedItems = groupByDate(appointments);
    const sortedGroupedEntries = Object.entries(groupedItems).sort(([dateA], [dateB]) => {
        return new Date(dateA) - new Date(dateB);
    });

    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
    };

    const handleTabChange = (tab) => {
        setCurrentPage(1);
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

    const handleStatusFilterChange = (value) => {
        setStatusFilter(value);
        setCurrentPage(1);
    };

    const handleMeetingTypeFilterChange = (value) => {
        setMeetingTypeFilter(value);
        setCurrentPage(1);
    };

    const handleShowCancelModal = (appointmentId) => {
        setSelectedAppointmentId(appointmentId);
        setShowCancelModal(true);
    };

    const handleCloseCancelModal = () => {
        setSelectedAppointmentId(null);
        setShowCancelModal(false);
    };

    const handleCancelAppointment = async (reason) => {
        try {
            const response = await updateAppointmentStatusApi({
                appointment_id: selectedAppointmentId,
                status: "cancelled",
                reason,
            });

            if (response?.error === false && response?.data) {
                handleCloseCancelModal();
                appointmentsQuery.refetch();
            } else {
                toast.error(t(response?.message) || t("somethingWentWrong"));
            }
        } catch (error) {
            // e.g. "You cannot cancel this appointment..." — the API rejects this as a 400,
            // so it lands here rather than in the response?.error branch above.
            console.error("Error cancelling appointment:", error);
            toast.error(error?.response?.data?.message || error?.message || t("somethingWentWrong"));
        }
    };

    const isLoading = appointmentsQuery.isLoading || appointmentsQuery.isFetching;
    const isError = appointmentsQuery.isError;

    return (
        <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-center gap-2 border-b border-border p-4 md:justify-between">
                <h1 className="text-base font-bold text-foreground md:text-xl">{t("myAppointments")}</h1>
                <div className="flex flex-wrap items-center gap-3">
                    {/* Status Filter */}
                    <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
                        <SelectTrigger className="w-full rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xs:w-[160px]">
                            <SelectValue placeholder={t("status")} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value=" ">{t("status")}</SelectItem>
                            <SelectItem value="pending">{t("pending")}</SelectItem>
                            <SelectItem value="confirmed">{t("confirmed")}</SelectItem>
                            <SelectItem value="completed">{t("completed")}</SelectItem>
                            <SelectItem value="cancelled">{t("cancelled")}</SelectItem>
                            <SelectItem value="rescheduled">{t("rescheduled")}</SelectItem>
                            <SelectItem value="auto_cancelled">{t("auto_cancelled")}</SelectItem>
                        </SelectContent>
                    </Select>

                    {/* Meeting Type Filter */}
                    <Select value={meetingTypeFilter} onValueChange={handleMeetingTypeFilterChange}>
                        <SelectTrigger className="w-full rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xs:w-[160px]">
                            <SelectValue placeholder={t("meetingType")} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value=" ">{t("meetingType")}</SelectItem>
                            <SelectItem value="in_person">{t("inPerson")}</SelectItem>
                            <SelectItem value="virtual">{t("virtual")}</SelectItem>
                            <SelectItem value="phone">{t("phone")}</SelectItem>
                        </SelectContent>
                    </Select>

                    <div className="flex w-full gap-2 rounded-xl border border-border bg-muted/60 p-1.5 sm:w-auto">
                        <button
                            type="button"
                            onClick={() => handleTabChange("upcoming")}
                            className={`flex-1 rounded-xl px-3 py-2 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-none ${activeTab === "upcoming"
                                ? "primaryBg text-white"
                                : "text-muted-foreground hover:bg-card hover:text-foreground"
                                }`}
                        >
                            {t("upcoming")}
                        </button>
                        <button
                            type="button"
                            onClick={() => handleTabChange("previous")}
                            className={`flex-1 rounded-xl px-3 py-2 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-none ${activeTab === "previous"
                                ? "primaryBg text-white"
                                : "text-muted-foreground hover:bg-card hover:text-foreground"
                                }`}
                        >
                            {t("previous")}
                        </button>
                    </div>
                </div>
            </div>

            {/* Content Container */}
            <div className="flex flex-col gap-0 p-4">
                {isLoading ? (
                    <AppointmentListSkeleton itemLength={itemsPerPage} />
                ) : isError ? (
                    <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
                        <SomethingWentWrong />
                    </div>
                ) : totalItems === 0 ? (
                    <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
                        <NoDataFound title={t("noAppointmentsFoundTitle")} description={t("noAppointmentsFound")} />
                    </div>
                ) : (
                    sortedGroupedEntries.map(([date, items]) => (
                        <div key={date} className="mb-6 flex flex-col gap-3">
                            {/* Date header */}
                            <div className="rounded-xl bg-muted/60 px-4 py-2">
                                <p className="text-sm font-medium text-muted-foreground">
                                    {t("date")} -{" "}
                                    <span className="font-bold text-foreground">{getAppointmentDateLabel(items[0])}</span>
                                </p>
                            </div>

                            <div className="flex flex-col gap-4">
                                {items.map((appointment) => (
                                    <AppointmentTableRow
                                        key={appointment.id}
                                        appointment={{
                                            ...appointment,
                                            agent: appointment.agent || appointment.admin,
                                            property: appointment.property,
                                        }}
                                        isAgent={false}
                                        showPropertyInfo={true}
                                        onCancel={handleShowCancelModal}
                                        activeTab={activeTab}
                                        refetchData={appointmentsQuery.refetch}
                                        isRequestedAppointment={true}
                                    />
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Pagination Footer */}
            {totalItems > 0 && (
                <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-border p-4">
                    <span className="text-[14px] font-medium text-foreground">
                        {t("showing")} {startIndex + 1} {t("to")} {endIndex}{" "}
                        {t("of")} {totalItems} {t("entries")}
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${currentPage === 1 ? "cursor-not-allowed opacity-50" : ""
                                }`}
                        >
                            <BiChevronLeft size={20} className="rtl:rotate-180" />
                        </button>
                        {[...Array(totalPages)].map((_, index) => (
                            <button
                                type="button"
                                key={index + 1}
                                onClick={() => handlePageChange(index + 1)}
                                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${currentPage === index + 1
                                    ? "primaryBg text-white"
                                    : "border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                                    }`}
                            >
                                {index + 1}
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${currentPage === totalPages ? "cursor-not-allowed opacity-50" : ""
                                }`}
                        >
                            <BiChevronRight size={20} className="rtl:rotate-180" />
                        </button>
                    </div>
                </div>
            )}

            {showCancelModal && (
                <AppointmentActionModal
                    isOpen={showCancelModal}
                    onClose={handleCloseCancelModal}
                    appointmentId={selectedAppointmentId}
                    actionType="cancel"
                    title="cancelAppointment"
                    warningText="cancelAppointmentWarning"
                    submitButtonText="confirmCancelAppointment"
                    submitButtonColor="bgRed"
                    initialReason=""
                    showWarning={true}
                    isRequired={true}
                    handleSubmit={handleCancelAppointment}
                />
            )}
        </div>
    );
};

export default UserAppointments;
