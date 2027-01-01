"use client";

import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useHasRehydrated } from "@/hooks/useHasRehydrated";

/**
 * Mirrors the client-side JWT (state.User.jwtToken, the token already used
 * for the Authorization header on every axios call) into a second, httpOnly
 * cookie that only the Next.js server can read. getServerSideProps uses it
 * to fetch personalized data during SSR instead of always rendering logged-out.
 *
 * Gated on useHasRehydrated so it never fires on the persisted token's first
 * appearance (redux-persist restoring localStorage), only on a real
 * login/logout transition — tracked via prevTokenRef.
 */
const AuthCookieSync = () => {
  const hasRehydrated = useHasRehydrated();
  const jwtToken = useSelector((state) => state.User?.jwtToken);
  const prevTokenRef = useRef(undefined);

  useEffect(() => {
    if (!hasRehydrated) return;
    if (prevTokenRef.current === jwtToken) return;

    const isFirstSync = prevTokenRef.current === undefined;
    prevTokenRef.current = jwtToken;

    if (jwtToken) {
      fetch("/api/auth/set-token/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: jwtToken }),
      }).catch(() => {});
    } else if (!isFirstSync) {
      fetch("/api/auth/clear-token/", { method: "POST" }).catch(() => {});
    }
  }, [hasRehydrated, jwtToken]);

  return null;
};

export default AuthCookieSync;
