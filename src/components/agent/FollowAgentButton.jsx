import { useEffect } from "react";
<<<<<<< HEAD
import { FiUserMinus, FiPlus } from "react-icons/fi";
=======
import { FiUserPlus, FiUserMinus, FiPlus } from "react-icons/fi";
>>>>>>> stage/pre-merge-working-tree
import { useTranslation } from "../context/TranslationContext";
import { useFollowAgent } from "@/hooks/useFollowAgent";

const FollowAgentButton = ({
  agentId,
  currentUserId,
  initialIsFollowing = false,
  initialFollowersCount = 0,
  onRequireLogin,
  onFollowersCountChange,
  className = "",
}) => {
  const t = useTranslation();

  const { isFollowing, followersCount, toggle, isLoading } = useFollowAgent(agentId, {
    initialIsFollowing,
    initialFollowersCount,
    onRequireLogin,
  });

  useEffect(() => {
    onFollowersCountChange?.(followersCount);
  }, [followersCount, onFollowersCountChange]);

  if (agentId === null || agentId === undefined) return null;
  if (currentUserId != null && Number(currentUserId) === Number(agentId)) return null;

  const baseClasses =
    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed";
  const followingClasses = "!bg-transparent border brandBorder brandColor";
  const notFollowingClasses = "primaryBg text-white hover:opacity-95";

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isLoading}
      className={`${baseClasses} ${isFollowing ? followingClasses : notFollowingClasses} ${className}`}
    >
      {isFollowing ? <FiUserMinus className="h-4 w-4 flex-shrink-0" /> : <FiPlus className="h-4 w-4 flex-shrink-0" />}
      <span>{isFollowing ? t("unfollow") : t("follow")}</span>
    </button>
  );
};

export default FollowAgentButton;
