import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { resolvedCountryIdQueryDef } from "@/lib/siteQueries";

// Reads the SSR-resolved country id from the dehydrated cache; falls back to the cookie client-side.
export const useResolvedCountryId = () => {
  const { data } = useQuery(
    resolvedCountryIdQueryDef(Cookies.get("country_id") || null)
  );
  return data;
};
