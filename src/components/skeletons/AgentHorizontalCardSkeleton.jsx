import { Skeleton } from "@/components/ui/skeleton";

const AgentHorizontalCardSkeleton = () => {
  return (
    <div className="w-full bg-card text-card-foreground shadow-card rounded-2xl newBorder overflow-hidden flex flex-col items-center relative">
      <Skeleton className="w-full h-[198px] rounded-none" />

      <div className="flex flex-col items-center gap-6 w-full px-4 pb-4 -mt-[88px]">
        <Skeleton className="w-[120px] h-[120px] rounded-2xl border-2 border-card shrink-0" />

        <div className="flex flex-col gap-4 items-start w-full">
          <div className="flex flex-col gap-4 items-center w-full">
            <div className="flex flex-col gap-2 items-center w-full">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-7 w-32 rounded-full" />
            </div>
            <div className="flex items-center gap-4 w-full">
              <Skeleton className="flex-1 h-11 rounded-xl" />
              <Skeleton className="flex-1 h-11 rounded-xl" />
            </div>
          </div>

          <div className="w-full border-t newBorderColor" />

          <div className="flex flex-col gap-4 items-start w-full">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 w-full">
                <Skeleton className="h-12 w-12 rounded-xl shrink-0" />
                <div className="flex flex-col gap-2 flex-1">
                  <Skeleton className="h-3 w-12" />
                  <Skeleton className="h-4 w-3/4 max-w-[220px]" />
                </div>
              </div>
            ))}
          </div>

          <div className="w-full border-t newBorderColor" />

          <div className="flex flex-col gap-6 items-start w-full">
            <Skeleton className="w-full h-12 rounded-xl" />
            <div className="flex items-center justify-center gap-4 w-full">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-10 w-10 rounded-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentHorizontalCardSkeleton;
