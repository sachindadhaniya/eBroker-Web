import { Skeleton } from "@/components/ui/skeleton";

const ChatListSkeleton = ({ count = 5 }) => {
    return (
        <div className="w-full">
            {Array.from({ length: count }).map((_, index) => (
                <div key={index} className="flex items-center p-4 border-b">
                    {/* Sender avatar skeleton */}
                    <div className="relative shrink-0">
                        <Skeleton className="h-10 w-10 md:h-12 md:w-12 rounded-full bg-gray-200" />
                    </div>

                    {/* Content skeleton */}
                    <div className="ml-3 flex flex-1 flex-col gap-1.5 overflow-hidden">
                        <div className="flex items-center gap-1">
                            {/* Name skeleton */}
                            <Skeleton className="h-4 w-24 md:w-32" />
                            {/* Blocked badge skeleton (sometimes visible) */}
                            {index % 3 === 0 && (
                                <Skeleton className="h-5 w-16 rounded" />
                            )}
                        </div>

                        <div className="flex items-center justify-between gap-2">
                            {/* Message/title skeleton */}
                            <Skeleton className="h-3 w-32 md:w-48" />
                            <div className="flex shrink-0 items-center gap-1">
                                {/* Time skeleton */}
                                <Skeleton className="h-3 w-10" />
                                {/* Unread count skeleton (sometimes visible) */}
                                {index % 2 === 0 && (
                                    <Skeleton className="h-5 w-5 rounded-full" />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ChatListSkeleton;
