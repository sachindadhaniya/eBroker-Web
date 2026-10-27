"use client";

import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";
import { useHasRehydrated } from "@/hooks/useHasRehydrated";

/**
 * Mirrors the client-side saved location (state.location, the redux-persist
 * slice Home.jsx uses for its property/project/other-section queries) into a
 * plain cookie — same non-sensitive class as the country_id cookie in
 * Header.jsx, so it's written directly client-side, no httpOnly/API route
 * needed. getServerSideProps reads it to prefetch the homepage with the real
 * location instead of always rendering the unfiltered default.
 *
 * Gated on useHasRehydrated so it never fires on the persisted location's
 * first appearance, only on a real set/clear transition — tracked via
 * prevSnapshotRef.
 */
const LocationCookieSync = () => {
  const hasRehydrated = useHasRehydrated();
  const location = useSelector((state) => state.location);
  const prevSnapshotRef = useRef(undefined);

  useEffect(() => {
    if (!hasRehydrated) return;

    const snapshot = JSON.stringify([
      location?.isLocationSet,
      location?.isLocationCleared,
      location?.latitude,
      location?.longitude,
      location?.radius,
    ]);
    if (prevSnapshotRef.current === snapshot) return;

    const isFirstSync = prevSnapshotRef.current === undefined;
    prevSnapshotRef.current = snapshot;

    if (location?.isLocationSet) {
      Cookies.set(
        "user_location",
        JSON.stringify({
          latitude: location.latitude,
          longitude: location.longitude,
          radius: location.radius,
          city: location.city,
          state: location.state,
          country: location.country,
          formatted_address: location.formatted_address,
        }),
        { expires: 365 }
      );
    } else if (!isFirstSync) {
      Cookies.remove("user_location");
    }
  }, [hasRehydrated, location]);

  return null;
};

export default LocationCookieSync;
