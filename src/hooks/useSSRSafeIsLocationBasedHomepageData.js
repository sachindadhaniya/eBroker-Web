import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

// `cacheData.isLocationBasedHomepageData` records whether the cached homepage data was fetched with location params; it's redux-persist'd, so a returning visitor has it restored from localStorage while the server (no persisted state) always renders `false` — reading it raw during render diverges SSR HTML from the client's first paint for those visitors. Returns false until mount (matching SSR), then the real Redux value — same contract as useSSRSafeLocation/useSSRSafeIsRTL — so anything derived from it (notably location-filtered link hrefs) hydrates cleanly.
export const useSSRSafeIsLocationBasedHomepageData = () => {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);
  const isLocationBasedHomepageData = useSelector(
    (state) => state?.cacheData?.isLocationBasedHomepageData
  );
  return hasMounted ? Boolean(isLocationBasedHomepageData) : false;
};
