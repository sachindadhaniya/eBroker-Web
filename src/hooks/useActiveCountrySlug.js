import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";

// Mirrors useActiveLocale's SSR-safe hasMounted two-phase pattern: pre-mount,
// fall back to the route-param-derived slug (matches SSR/first client render);
// post-mount, use the real Redux value — same hydration-mismatch avoidance.
export const useActiveCountrySlug = () => {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);

  const router = useRouter();
  const routeCountrySlug = router?.query?.country || "all";
  const activeCountry = useSelector((state) => state.CountrySettings?.active_country);
  const countries = useSelector((state) => state.CountrySettings?.countries);

  if (!hasMounted) return routeCountrySlug;
  if (!activeCountry?.id) return "all";
  // A country persisted before slugs existed has none; the live list has it
  const fullCountry = activeCountry.slug ? activeCountry : (countries || []).find((c) => c.id === activeCountry.id);
  return fullCountry?.slug || "all";
};
