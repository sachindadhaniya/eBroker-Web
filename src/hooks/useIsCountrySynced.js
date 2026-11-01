import { useRouter } from "next/router";
import { useSelector } from "react-redux";

// True once Redux's active_country matches the URL's [country] segment. Layout syncs it a render after the URL changes, so a country-scoped query enabled before then fires with the previous X-Country-Id. Nothing to wait for on routes without a [country] segment, or when the slug names no real country (Layout never syncs those, so waiting would block the fetch forever).
export const useIsCountrySynced = () => {
  const router = useRouter();
  const activeCountry = useSelector((state) => state.CountrySettings?.active_country);
  const countries = useSelector((state) => state.CountrySettings?.countries);
  const isCountryLoaded = useSelector((state) => state.CountrySettings?.isCountryLoaded);

  if (!router.isReady) return false;
  // The agent panel mounts VerticleLayout, not Layout, so nothing syncs active_country to its URL (which has no country segment); waiting for a match would keep its queries disabled whenever a country was picked on the public site
  if (router.pathname.startsWith("/[lang]/[country]/agent/")) return true;
  const slug = router.query?.country;
  if (!slug) return true;
  if (slug === "all") return !activeCountry?.id;
  if (!isCountryLoaded) return false;
  const isKnownCountry = (countries || []).some((c) => c.slug === slug);
  if (!isKnownCountry) return true;
  return Boolean(activeCountry?.id) && activeCountry.slug === slug;
};
