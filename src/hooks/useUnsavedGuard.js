import { useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/router";
import Swal from "sweetalert2";

/**
 * Blocks browser tab close/reload, browser back/forward, and Next.js SPA
 * navigation when the user has unsaved progress.
 *
 * @param {boolean} isActive Whether the guard should block navigation.
 * @param {{ title: string, text: string, confirmButtonText: string, cancelButtonText: string }} messages
 *   Translated strings for the Swal confirm dialog.
 * @returns {{ bypassGuard: () => void }} Helper to permanently disable the guard before programmatic navigation (e.g. after successful submit).
 */
const useUnsavedGuard = (isActive, messages) => {
    const router = useRouter();
    const isActiveRef = useRef(isActive);
    const isNavigatingRef = useRef(false);
    const messagesRef = useRef(messages);

    useEffect(() => {
        isActiveRef.current = isActive;
    }, [isActive]);

    useEffect(() => {
        messagesRef.current = messages;
    }, [messages]);

    const bypassGuard = useCallback(() => {
        isActiveRef.current = false;
        isNavigatingRef.current = true;
    }, []);

    // Handle beforeunload (tab close, browser refresh)
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (!isActiveRef.current || isNavigatingRef.current) return;
            e.preventDefault();
            e.returnValue = "";
            return "";
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, []);

    // Handle Next.js route change & browser back/forward (popstate)
    useEffect(() => {
        let isDialogOpen = false;

        const showConfirmDialog = (targetUrl) => {
            if (isDialogOpen) return;
            isDialogOpen = true;

            const msg = messagesRef.current;
            Swal.fire({
                title: msg?.title || "Leave this page?",
                text: msg?.text || "You may lose your progress.",
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: msg?.confirmButtonText || "Yes, leave",
                cancelButtonText: msg?.cancelButtonText || "Stay",
                customClass: {
                    confirmButton: "Swal-confirm-buttons",
                    cancelButton: "Swal-cancel-buttons",
                },
                reverseButtons: true,
            }).then((result) => {
                isDialogOpen = false;
                if (result.isConfirmed) {
                    isActiveRef.current = false;
                    isNavigatingRef.current = true;
                    if (targetUrl) {
                        router.push(targetUrl);
                    }
                }
            });
        };

        const handleRouteChangeStart = (url) => {
            if (!isActiveRef.current || isNavigatingRef.current) return;

            // Allow query/hash changes on the same path
            const currentPath = (router.asPath || "").split(/[?#]/)[0];
            const targetPath = (url || "").split(/[?#]/)[0];
            if (currentPath === targetPath) return;

            // Trigger confirm dialog immediately
            showConfirmDialog(url);

            // Cleanly abort Next.js route change using Next.js cancelled error convention
            const abortError = new Error("Abort route change by useUnsavedGuard. Please ignore.");
            abortError.cancelled = true;
            router.events.emit("routeChangeError", abortError, url);
            throw abortError;
        };

        const handleBeforePopState = ({ as }) => {
            if (!isActiveRef.current || isNavigatingRef.current) return true;

            // Keep current URL in browser address bar
            window.history.pushState(null, "", router.asPath);
            showConfirmDialog(as);
            return false;
        };

        router.events.on("routeChangeStart", handleRouteChangeStart);
        router.beforePopState(handleBeforePopState);

        return () => {
            router.events.off("routeChangeStart", handleRouteChangeStart);
            router.beforePopState(() => true);
        };
    }, [router]);

    return { bypassGuard };
};

export default useUnsavedGuard;

