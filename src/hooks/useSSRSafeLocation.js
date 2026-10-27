import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

// Redux's `location` slice has no SSR equivalent (empty on server, no react-query fallback like webSettings/languages), so return {} until mounted then the real value, avoiding hydration mismatches on location-filtered link hrefs (getProjectFilters/getCategoryLink/getLocationLatLngFilter).
export const useSSRSafeLocation = () => {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);
  const locationFromRedux = useSelector((state) => state.location);
  return hasMounted ? locationFromRedux : {};
};
