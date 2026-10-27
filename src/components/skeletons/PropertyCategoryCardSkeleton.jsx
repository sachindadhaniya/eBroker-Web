import { Skeleton } from "../ui/skeleton";

const PropertyCategoryCardSkeleton = ({ count = 1 }) => {
    if (count === 1) {
        return (
            <div className="h-16 w-full p-2 bg-white rounded-lg border border-[#e7e7e7] inline-flex items-center gap-4 overflow-hidden animate-pulse">
                <div className="w-12 h-12 bg-stone-100 rounded-lg flex justify-center items-center shrink-0">
                    <Skeleton className="w-6 h-6 rounded bg-neutral-200" />
                </div>
                <Skeleton className="h-5 w-24 rounded bg-neutral-200" />
            </div>
        );
    }

    return (
        <>
            {Array.from({ length: count }).map((_, index) => (
                <div
                    key={index}
                    className="h-16 w-full p-2 bg-white rounded-lg border border-[#e7e7e7] inline-flex items-center gap-4 overflow-hidden animate-pulse"
                >
                    <div className="w-12 h-12 bg-stone-100 rounded-lg flex justify-center items-center shrink-0">
                        <Skeleton className="w-6 h-6 rounded bg-neutral-200" />
                    </div>
                    <Skeleton className="h-5 w-24 rounded bg-neutral-200" />
                </div>
            ))}
        </>
    );
};

export default PropertyCategoryCardSkeleton;
