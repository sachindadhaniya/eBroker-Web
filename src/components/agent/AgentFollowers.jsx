
import { getAgentFollowersApi } from '@/api/apiRoutes'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import CustomPagination from '@/components/ui/custom-pagination'
import ReusableTable from "@/components/ui/reusable-table"
import { Skeleton } from "@/components/ui/skeleton"
import { useEffect, useState } from 'react'
import { useTranslation } from '../context/TranslationContext'
import Link from 'next/link'


const TableLoadingSkeleton = ({ itemLength }) => (
    <div className="w-full">
        <div className="bg-muted/50 border-y border-border">
            <div className="grid grid-cols-4 px-6 py-4">

                {['w-10', 'w-40', 'w-40', 'w-40'].map((width, i) => (
                    <Skeleton key={i} className={`h-4 ${width}`} />
                ))}
            </div>
        </div>
        {[...Array(Number(itemLength))].map((_, rowIndex) => (
            <div key={rowIndex} className="border-b border-border px-6 py-4">

                <div className="grid grid-cols-4 gap-4 items-center">
                    <Skeleton className="h-4 w-10" />
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-40" />
                </div>
            </div>
        ))}
    </div>
);

const AgentFollowers = () => {

    const t = useTranslation()

    const [limit] = useState(10)
    const [offset, setOffset] = useState(0)
    const [followers, setFollowers] = useState([])
    const [isLoading, setIsLoading] = useState(false)
    const [isPageLoading, setIsPageLoading] = useState(false)
    const [total, setTotal] = useState(0)

    const fetchFollowers = async () => {
        try {
            if (!isPageLoading) {
                setIsLoading(true)
            }

            const res = await getAgentFollowersApi({
                limit: limit.toString(),
                offset: offset.toString()
            })

            if (!res?.error) {
                setFollowers(res?.data || [])
                setTotal(res?.total || res?.meta?.total || 0)
            }
        } catch (error) {
            console.error("Error fetching followers", error)
        } finally {
            setIsLoading(false)
            setIsPageLoading(false)
        }
    }

    useEffect(() => {
        fetchFollowers()
    }, [offset, limit])

    const handlePageChange = (page) => {
        setIsPageLoading(true)
        setOffset((page - 1) * limit)
    }

    const tableColumns = [
        {
            header: t("id"),
            accessor: "id",
            align: "center",

        },
        {
            header: t("profile"),
            accessor: "profile",
            align: "center",
            renderCell: (follower) => (
                <div className="flex justify-center items-center space-x-3">
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={follower?.profile || ""} alt={follower?.name || "User"} />
                        <AvatarFallback>{follower?.name ? follower?.name?.charAt(0) : "U"}</AvatarFallback>
                    </Avatar>
                </div>
            ),
        },
        {
            header: t("name"),
            accessor: "name",
            align: "center",
        },
        {
            header: t("email"),
            accessor: "email",
            align: "center",

            renderCell: (follower) => {
                const email = follower?.email?.trim();
                if (!email) return "—";
                if (email.includes("*")) {
                    return <span className="rounded bg-muted px-2 py-1 font-mono text-xs">{email}</span>;
                }
                return <Link href={`mailto:${email}`} className="text-center">{email}</Link>;
            },

        },
    ];

    return (
        <div className="w-full max-w-full overflow-y-auto">
            <h1 className="text-2xl font-medium text-foreground mb-4">{t("myFollowers")}</h1>
            <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
                {(isLoading || isPageLoading) ? (
                    <TableLoadingSkeleton itemLength={limit} />
                ) : (
                    <ReusableTable
                        columns={tableColumns}
                        data={followers}
                        loading={false}
                        emptyMessage={t("noDataAvailable")}
                        parentclassname={`${total > limit ? "rounded-t-xl" : "rounded-xl"} !overflow-hidden`}
                    />
                )}

                {total > limit && (

                    <div className={`transition-opacity duration-200 ${isPageLoading ? 'opacity-50' : 'opacity-100'}`}>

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

                                entries: t("entries")

                            }}
                        />
                    </div>
                )}
            </div>
        </div>

    )
}

export default AgentFollowers

