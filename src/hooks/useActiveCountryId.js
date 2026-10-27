import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useResolvedCountryId } from "./useResolvedCountryId";

// SSR-resolved country id until mount, then the real Redux value — same reasoning as useActiveLocale.
export const useActiveCountryId = () => {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);

  const resolvedCountryId = useResolvedCountryId();
  const activeCountryId = useSelector((state) => state.CountrySettings?.active_country?.id);

  return hasMounted ? (activeCountryId ?? resolvedCountryId ?? null) : (resolvedCountryId ?? null);
};
