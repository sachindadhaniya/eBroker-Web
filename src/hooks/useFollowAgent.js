import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import { useAuthStatus } from "./useAuthStatus";
import { useTranslation } from "@/components/context/TranslationContext";
import { toggleFollowAgentApi } from "@/api/apiRoutes";
<<<<<<< HEAD
import { useQueryClient } from "@tanstack/react-query";
=======
>>>>>>> stage/pre-merge-working-tree

export const useFollowAgent = (
  agentId,
  { initialIsFollowing = false, initialFollowersCount = 0, onRequireLogin } = {}
) => {
  const t = useTranslation();
  const isUserLoggedIn = useAuthStatus();
<<<<<<< HEAD
  const queryClient = useQueryClient();
=======
>>>>>>> stage/pre-merge-working-tree

  const [isFollowing, setIsFollowing] = useState(Boolean(initialIsFollowing));
  const [followersCount, setFollowersCount] = useState(Number(initialFollowersCount) || 0);
  const [isLoading, setIsLoading] = useState(false);

<<<<<<< HEAD

=======
>>>>>>> stage/pre-merge-working-tree
  // Re-sync from fresh props on refetch (e.g. login/logout)
  useEffect(() => {
    setIsFollowing(Boolean(initialIsFollowing));
    setFollowersCount(Number(initialFollowersCount) || 0);
  }, [agentId, initialIsFollowing, initialFollowersCount]);

  const toggle = async () => {
    if (isLoading) return;

    if (!isUserLoggedIn) {
      Swal.fire({
        title: t("plzLogFirst"),
        icon: "warning",
        allowOutsideClick: true,
        showCancelButton: false,
        customClass: {
          confirmButton: "Swal-confirm-buttons",
          cancelButton: "Swal-cancel-buttons",
        },
        confirmButtonText: t("ok"),
      }).then((result) => {
        if (result.isConfirmed) {
          onRequireLogin?.();
        }
      });
      return;
    }

    const nextIsFollowing = !isFollowing;
    setIsFollowing(nextIsFollowing);
    setFollowersCount((prev) => Math.max(0, prev + (nextIsFollowing ? 1 : -1)));
    setIsLoading(true);

    try {
      const res = await toggleFollowAgentApi({ agent_id: agentId });

      if (res?.error === false) {
        setIsFollowing(Boolean(res?.data?.is_following));
<<<<<<< HEAD
        if (queryClient) {
          try {
            queryClient.invalidateQueries({ queryKey: ["agentDetail"] });
            queryClient.invalidateQueries({ queryKey: ["getFollowingAgents"] });
            queryClient.invalidateQueries({ queryKey: ["agentFollowers"] });
          } catch (err) {
            // Non-critical cache invalidation failure
          }
        }
=======
>>>>>>> stage/pre-merge-working-tree
      } else {
        setIsFollowing(!nextIsFollowing);
        setFollowersCount((prev) => Math.max(0, prev + (nextIsFollowing ? -1 : 1)));
        toast.error(t(res?.message) || t("somethingWentWrong"));
      }
    } catch (error) {
      setIsFollowing(!nextIsFollowing);
      setFollowersCount((prev) => Math.max(0, prev + (nextIsFollowing ? -1 : 1)));
      toast.error(t(error?.message) || t("somethingWentWrong"));
    } finally {
      setIsLoading(false);
    }
  };

  return { isFollowing, followersCount, toggle, isLoading };
};
