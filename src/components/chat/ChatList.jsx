import { formatTimeDifference, VerifiedAgentBadge, VerifiedUserBadge } from "@/utils/helperFunction";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { ChatListSkeleton } from "@/components/skeletons";
import { useTranslation } from "../context/TranslationContext";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";

const ChatList = ({ conversations, activeChat, handleSelectChat, loading }) => {
  const t = useTranslation();
  const router = useRouter();
  const webSettings = useSelector((state) => state?.WebSetting?.data);
  const isUserChat = router?.asPath?.includes("/user/chat");

  if (loading) {
    return <ChatListSkeleton count={5} />;
  }

  return (
    <>
      {conversations &&
        conversations?.map((conversation) => {
          const isActive =
            String(activeChat?.property_id || "") === String(conversation?.property_id || "") &&
            String(activeChat?.user_id || "") === String(conversation?.user_id || "");

          return (
            <div
              key={`${conversation?.property_id ?? "none"}-${conversation?.user_id}`}
              onClick={() => handleSelectChat(conversation)}
              className={`flex cursor-pointer items-center p-4 transition-colors hover:bg-muted/60 rtl:gap-2 ${isActive
                ? "primaryBorderColor primaryBgLight border-s-4 bg-muted/50"
                : "border-b border-border"
                } ${conversation?.is_blocked_by_me ? "opacity-75" : ""}`}
            >
              <div className="relative shrink-0">
                <div className="flex h-10 w-10 items-center overflow-hidden rounded-full bg-muted md:h-12 md:w-12">
                  {conversation?.profile ? (
                    <ImageWithPlaceholder
                      src={conversation?.profile}
                      alt={conversation?.name}
                      className="h-10 w-10 object-cover md:h-12 md:w-12"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      {conversation?.name?.charAt(0)}
                    </div>
                  )}
                </div>
              </div>
              <div className="ms-3 flex min-w-0 flex-1 flex-col gap-0.5 overflow-hidden">
                <div className="flex items-center gap-1 min-w-0">
                  <h3 className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                    {conversation?.name}
                  </h3>
                  {conversation?.is_blocked_by_me && (
                    <span className="shrink-0 rounded bg-destructive/15 px-1.5 py-0.5 text-xs text-destructive">
                      {t("blocked")}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 min-w-0">
                  {conversation?.has_property !== false && (conversation?.translated_title || conversation?.title) ? (
                    <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                      {conversation?.translated_title || conversation?.title}
                    </p>
                  ) : (
                    <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground/70 italic">
                      {t("directMessage") || "Direct Message"}
                    </p>
                  )}
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="text-xs text-muted-foreground rtl:ltr-number">
                      {formatTimeDifference(conversation?.date)}
                    </span>
                    {conversation?.unread_count > 0 && (
                      <div className="primaryBg flex h-5 w-5 items-center justify-center rounded-full text-[10px] text-white">
                        {conversation?.unread_count}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
    </>
  );
};

export default ChatList;
