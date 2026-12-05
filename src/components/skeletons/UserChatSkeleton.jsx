import { Skeleton } from "@/components/ui/skeleton";
import ChatListSkeleton from "./ChatListSkeleton";
import ChatHeaderSkeleton from "./ChatHeaderSkeleton";
import ChatMessageSkeleton from "./ChatMessageSkeleton";
import ChatInputSkeleton from "./ChatInputSkeleton";
import NoChatFoundSkeleton from "./NoChatFoundSkeleton";
import SelectConversationSkeleton from "./SelectConversationSkeleton";

const UserChatSkeleton = ({ isMobile = false, showTabs = false }) => {
    return (
        <div className="flex h-[700px] min-h-[90%] flex-col">
            <div className="flex h-full w-full bg-card text-card-foreground">
                {/* Chat List Skeleton */}
                {(!isMobile || (isMobile && false)) && (
                    <div className="flex w-full flex-col overflow-y-auto border-e border-border sm:w-1/3">
                        {showTabs && (
                            <div className="flex min-h-16 items-center px-3 border-b newBorderColor bg-card md:min-h-20">
                                <div className="grid w-full grid-cols-2 gap-1.5 bg-muted p-1 rounded-xl">
                                    <Skeleton className="h-8 rounded-xl bg-card shadow-sm" />
                                    <Skeleton className="h-8 rounded-xl bg-muted-foreground/20" />
                                </div>
                            </div>
                        )}
                        <ChatListSkeleton count={6} />
                    </div>
                )}

                {/* Chat Area Skeleton */}
                {(!isMobile || (isMobile && true)) && (
                    <div className="flex w-full flex-col">
                        {/* Chat Header Skeleton */}
                        <ChatHeaderSkeleton isMobile={isMobile} />

                        {/* Chat Messages Skeleton */}
                        <div className="flex-1 overflow-hidden">
                            <ChatMessageSkeleton count={6} />
                        </div>

                        {/* Chat Input Skeleton */}
                        <ChatInputSkeleton isMobile={isMobile} />
                    </div>
                )}
            </div>
        </div>
    );
};

// Export individual components for use in other places
export {
    ChatListSkeleton,
    ChatHeaderSkeleton,
    ChatMessageSkeleton,
    ChatInputSkeleton,
    NoChatFoundSkeleton,
    SelectConversationSkeleton,
};

export default UserChatSkeleton;
