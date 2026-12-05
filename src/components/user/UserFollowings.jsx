"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiUserMinus } from "react-icons/fi";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import CustomPagination from "@/components/ui/custom-pagination";
import ReusableTable from "@/components/ui/reusable-table";
import { Skeleton } from "@/components/ui/skeleton";
import NoDataFound from "../no-data-found/NoDataFound";
import { useTranslation } from "../context/TranslationContext";
import { getFollowingAgentsApi, toggleFollowAgentApi } from "@/api/apiRoutes";

const TableLoadingSkeleton = ({ itemLength }) => (
    <div className="w-full">
        <div className="border-y border-border bg-muted/60">
            <div className="grid grid-cols-3 px-6 py-4">

                {["w-10", "w-40", "w-32"].map((width, i) => (
                    <Skeleton key={i} className={`h-4 ${width}`} />
                ))}
            </div>
        </div>
        {[...Array(Number(itemLength))].map((_, rowIndex) => (
            <div key={rowIndex} className="border-b border-border px-6 py-4">

                <div className="grid grid-cols-3 items-center gap-4">
                    <Skeleton className="h-4 w-10" />
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                    <Skeleton className="h-8 w-24 rounded-xl" />
                </div>
            </div>
        ))}
    </div>
);

const UserFollowings = () => {
    const t = useTranslation();



    const [limit] = useState(10);
    const [offset, setOffset] = useState(0);
    const [followings, setFollowings] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isPageLoading, setIsPageLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const [unfollowingId, setUnfollowingId] = useState(null);

    const fetchFollowings = async () => {
        try {

            if (!isPageLoading) {
                setIsLoading(true);
            }

            const res = await getFollowingAgentsApi({ limit, offset });

            if (!res?.error) {
                setFollowings(res?.data || []);
                setTotal(res?.total_count || 0);

            }
        } catch (error) {
            console.error("Error fetching followings", error);
        } finally {
            setIsLoading(false);
            setIsPageLoading(false);
        }
    };

    useEffect(() => {
        fetchFollowings();
    }, [offset]);

    const handlePageChange = (page) => {
        setIsPageLoading(true);
        setOffset((page - 1) * limit);
    };

    const handleUnfollow = async (agent) => {
        const agentId = agent?.is_admin ? 0 : agent?.id;
        setUnfollowingId(agent?.id ?? 0);


        try {
            const res = await toggleFollowAgentApi({ agent_id: agentId });


            if (res?.error === false) {
                setFollowings((prev) => prev.filter((item) => item !== agent));
                setTotal((prev) => Math.max(0, prev - 1));
                toast.success(t(res?.message) || t("unfollow"));
            } else {
                toast.error(t(res?.message) || t("somethingWentWrong"));
            }
        } catch (error) {
            toast.error(t(error?.message) || t("somethingWentWrong"));
        } finally {
            setUnfollowingId(null);
        }
    };

    const tableColumns = [
        {
            header: "#",
            accessor: "rowNumber",
            align: "center",
            renderCell: (_agent, index) => offset + index + 1,
        },
        {
            header: t("name"),
            accessor: "name",
            align: "left",
            renderCell: (agent) => (
                <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={agent?.profile || ""} alt={agent?.name || "Agent"} />
                        <AvatarFallback>{agent?.name ? agent.name.charAt(0) : "A"}</AvatarFallback>
                    </Avatar>
                    <span>{agent?.name}</span>
                </div>
            ),
        },
        {
            header: t("action"),
            accessor: "action",
            align: "center",
            renderCell: (agent) => (
                    <button
                    type="button"
                    onClick={() => handleUnfollow(agent)}
                    disabled={unfollowingId === (agent?.id ?? 0)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <FiUserMinus className="h-4 w-4 shrink-0" />
                    <span>{t("unfollow")}</span>
                </button>
            ),
        },
    ];

    return (
        <div className="flex w-full flex-col rounded-2xl border border-border bg-card shadow-card">
            <div className="flex items-center justify-between border-b border-border p-6">
                <h1 className="text-base font-bold text-foreground md:text-xl">{t("followings")}</h1>
            </div>

            <div className="p-4">
                {(isLoading || isPageLoading) ? (
                    <TableLoadingSkeleton itemLength={limit} />
                ) : followings.length === 0 ? (
                    <NoDataFound
                        title={t("noFollowingsFoundTitle")}
                        description={t("noFollowingsFoundDescription")}
                    />
                ) : (
                    <ReusableTable
                        columns={tableColumns}
                        data={followings}
                        loading={false}
                        emptyMessage={t("noDataAvailable")}
                        parentclassname={`${total > limit ? "rounded-t-xl" : "rounded-xl"} !overflow-hidden`}
                    />
                )}

                {total > limit && (
                    <div className={`transition-opacity duration-200 ${isPageLoading ? "opacity-50" : "opacity-100"}`}>
                        <CustomPagination
                            currentPage={Math.floor(offset / limit) + 1}
                            totalItems={total}
                            itemsPerPage={limit}
                            onPageChange={handlePageChange}
                            isLoading={isPageLoading}
                            translations={{
                                showing: t("showing"),
                                to: t("to"),
                                of: t("of"),
                                entries: t("entries"),
                            }}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserFollowings;


