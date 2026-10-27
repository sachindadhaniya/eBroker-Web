"use client";
/**
 * FCMProvider.jsx
 *
 * Single source of push notification infrastructure — mounted ONCE in _app.js.
 *
 * On mount:
 *   1. Registers the Firebase service worker (with retry)
 *   2. Sets up the one foreground message listener (onMessage)
 *
 * Page-level components that need to react to a notification (e.g. dashboards
 * updating local state) use the `useForegroundNotification` hook below instead
 * of registering their own onMessage listener — that's what caused duplicate
 * notifications before.
 */

import React, { useEffect, useRef } from "react";
import { registerServiceWorker, setupForegroundListener } from "@/firebase/messaging";

const foregroundSubscribers = new Set();

/** Subscribe to foreground notification payloads without a second onMessage listener. */
export const useForegroundNotification = (callback) => {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    const handler = (data) => callbackRef.current?.(data);
    foregroundSubscribers.add(handler);
    return () => foregroundSubscribers.delete(handler);
  }, []);
};

const buildNotificationUrl = (payload) => {
  try {
    if (payload?.data?.chat_message_type) {
      const url = new URL("/user/chat", window.location.origin);
      url.searchParams.set("propertyId", payload.data.property_id || "");
      url.searchParams.set("userId", payload.data.sender_id || "");
      return url.toString();
    }
  } catch (error) {
    console.error("[FCMProvider] Error building notification URL:", error);
  }
  return window.location.origin;
};

const showForegroundNotification = async (payload) => {
  try {
    if (
      typeof window === "undefined" ||
      document.visibilityState !== "visible" ||
      !("Notification" in window) ||
      Notification.permission !== "granted"
    ) {
      return;
    }

    const title = payload?.notification?.title || "Notification";
    const notificationOptions = {
      body: payload?.notification?.body,
      icon: payload?.data?.icon || "/favicon.ico",
      image: payload?.notification?.image || payload?.data?.image,
      requireInteraction: true,
      data: {
        url: buildNotificationUrl(payload),
      },
    };

    if ("serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(title, notificationOptions);
      return;
    }

    new Notification(title, notificationOptions);
  } catch (error) {
    console.error("[FCMProvider] Error showing foreground notification:", error);
  }
};

const FCMProvider = () => {
  const unsubscribeRef = useRef(null);

  useEffect(() => {
    const initServiceWorker = async () => {
      try {
        await registerServiceWorker({ maxRetries: 3 });
      } catch (error) {
        console.error("[FCMProvider] Service worker registration error:", error);
      }
    };

    initServiceWorker();
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initForegroundListener = async () => {
      try {
        const unsubscribe = await setupForegroundListener((payload) => {
          if (!isMounted) return;

          if (
            payload?.data &&
            typeof document !== "undefined" &&
            document.visibilityState === "visible"
          ) {
            foregroundSubscribers.forEach((cb) => cb(payload.data));
            void showForegroundNotification(payload);
          }
        });

        if (isMounted) {
          unsubscribeRef.current = unsubscribe;
        } else if (typeof unsubscribe === "function") {
          unsubscribe();
        }
      } catch (error) {
        console.error("[FCMProvider] Error setting up foreground listener:", error);
      }
    };

    initForegroundListener();

    return () => {
      isMounted = false;
      if (typeof unsubscribeRef.current === "function") {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, []);

  return null;
};

export default FCMProvider;
