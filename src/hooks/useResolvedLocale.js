import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { resolvedLocaleQueryDef } from "@/lib/siteQueries";

// Reads the SSR-resolved locale (cookie -> query -> site default -> "en", see pages/index.jsx's GSSP) from the dehydrated cache with no prop drilling. Pages that haven't prefetched this query (not-migrated pages, pure client-side routes) get a sensible client-only fallback from the queryFn instead of a cache hit.
export const useResolvedLocale = () => {
  const router = useRouter();
  const { data } = useQuery(
    resolvedLocaleQueryDef(router.query?.lang || "en")
  );
  return data;
};
