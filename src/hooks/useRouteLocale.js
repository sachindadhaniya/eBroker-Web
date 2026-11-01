import { useRouter } from "next/router";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { useActiveCountrySlug } from "@/hooks/useActiveCountrySlug";

// lang/country the current URL carries; falls back to the Redux-backed values when the route has none (e.g. a non-localized page, or query not populated yet).
export const useRouteLocale = () => {
  const router = useRouter();
  const reduxLang = useActiveLocale();
  const reduxCountrySlug = useActiveCountrySlug();

  const routeLang = router?.query?.lang;
  const routeCountry = router?.query?.country;

  return {
    activeLang: typeof routeLang === "string" && routeLang ? routeLang : reduxLang,
    activeCountrySlug: typeof routeCountry === "string" && routeCountry ? routeCountry : reduxCountrySlug,
  };
};
