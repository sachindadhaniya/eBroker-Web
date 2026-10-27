import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

// Agent profile card skeleton - matches AgentProfileCard layout
const AgentCardSkeleton = () => {
    return (
        <div className="w-full bg-white rounded-2xl border newBorderColor p-4 flex flex-col items-center relative">
            {/* Header banner + Avatar skeleton */}
            <div className="relative w-full h-32 rounded-lg">
                <Skeleton className="w-full h-full rounded-lg" />
                {/* Follower pill skeleton */}
                <div className="absolute bottom-2 right-2 rtl:right-auto rtl:left-2">
                    <Skeleton className="h-6 w-24 rounded-lg" />
                </div>
                {/* Avatar skeleton */}
                <div className="absolute top-20 left-4 rtl:left-auto rtl:right-4">
                    <Skeleton className="w-20 h-20 rounded-lg border-2 border-white" />
                </div>
            </div>

            {/* Agent info & stats section */}
            <div className="mt-12 w-full flex flex-col gap-3">
                {/* Name */}
                <Skeleton className="h-5 w-32" />
                {/* Email */}
                <Skeleton className="h-4 w-44" />

                {/* Properties and Projects stats box */}
                <div className="w-full primaryBackgroundBg rounded-lg p-2.5 flex flex-col items-center justify-center gap-2 border newBorderColor">
                    <div className="w-full flex items-center justify-center gap-1">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-6" />
                    </div>
                    <div className="w-full border-t newBorderColor" />
                    <div className="w-full flex items-center justify-center gap-1">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-6" />
                    </div>
                </div>
            </div>
        </div>
    );
};

// Skeleton for agents section - matches AgentSwiperSection layout
const AgentSectionSkeleton = () => {
    return (
        <div className="bg-white">
            <div className="container mx-auto px-4 py-5 md:py-10 lg:py-[60px]">
                <div className="primaryBgLight px-4 py-5 md:py-10 lg:py-[60px] md:px-[55px] lg:px-[75px] rounded-2xl">
                    <div className="w-full flex flex-col gap-4 md:gap-6 xl:gap-12 items-center relative">
                        {/* Title skeleton - centered, multi-line */}
                        <div className="flex flex-col items-center gap-2 mx-auto max-w-2xl">
                            <Skeleton className="h-6 md:h-9 w-72 md:w-[550px]" />
                            <Skeleton className="h-6 md:h-9 w-56 md:w-96" />
                        </div>

                        {/* Mobile Carousel skeleton - single card */}
                        <div className="w-full block md:hidden flex-1">
                            <div className="flex justify-center px-4">
                                <div className="w-full max-w-[300px]">
                                    <AgentCardSkeleton />
                                </div>
                            </div>
                        </div>

                        {/* Desktop Carousel skeleton - 4 cards visible */}
                        <div className="w-full hidden md:block flex-1">
                            <div className="flex gap-4">
                                {[1, 2, 3, 4].map((_, index) => (
                                    <div key={index} className="flex-1">
                                        <AgentCardSkeleton />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Find Your Agent Button skeleton - centered */}
                        <div className="flex justify-center">
                            <Skeleton className="h-12 w-44 rounded-md bg-gray-300" />
                        </div>

                        {/* Navigation arrows - left */}
                        <div className="absolute top-1/2 -translate-y-1/2 -left-2 md:left-0">
                            <Skeleton className="h-10 md:h-16 w-10 md:w-10 rounded-md" />
                        </div>

                        {/* Navigation arrows - right */}
                        <div className="absolute top-1/2 -translate-y-1/2 -right-2 md:right-0">
                            <Skeleton className="h-10 md:h-16 w-10 md:w-10 rounded-md" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AgentSectionSkeleton;
