import { useCallback, useRef } from "react";
import { useRouter } from "next/router";
import { useDispatch } from "react-redux";
import { setRole } from "@/redux/slices/authSlice";

// Flips the role to `role` once the navigation we were armed for is committed, so a route blocked by useUnsavedGuard ("Stay") leaves the current role untouched.
// beforeHistoryChange, not routeChangeComplete: Layout.jsx bounces a still-"agent" role back to /agent/dashboard when it mounts, and that happens before routeChangeComplete.
export const useSwitchRoleOnLeave = (role) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const disarmRef = useRef(null);

  return useCallback(() => {
    // router.events outlives this component, which unmounts when the layout swaps on the route change
    disarmRef.current?.();

    // Pinned to the first URL seen so a later navigation after "Stay" (e.g. the post-submit redirect) can't trigger the switch
    let target = null;
    const captureTarget = (url) => {
      target ??= url;
    };
    // The guard throws from its own routeChangeStart listener, which can skip ours, but it emits routeChangeError with the blocked URL
    const captureBlockedTarget = (err, url) => {
      if (err?.cancelled) captureTarget(url);
    };
    const disarm = () => {
      router.events.off("routeChangeStart", captureTarget);
      router.events.off("routeChangeError", captureBlockedTarget);
      router.events.off("beforeHistoryChange", handleCommit);
      disarmRef.current = null;
    };
    const handleCommit = (url) => {
      disarm();
      if (url === target) dispatch(setRole({ data: role }));
    };

    disarmRef.current = disarm;
    router.events.on("routeChangeStart", captureTarget);
    router.events.on("routeChangeError", captureBlockedTarget);
    router.events.on("beforeHistoryChange", handleCommit);
  }, [router, dispatch, role]);
};

export default useSwitchRoleOnLeave;

