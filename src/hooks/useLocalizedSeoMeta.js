import { useRouter } from "next/router";
import { useQuery } from "@tanstack/react-query";

// Detail endpoints return either [record] or the record itself
const getRecord = (res) => (Array.isArray(res?.data) ? res.data[0] : res?.data);

// A language switch is a shallow route change, so getServerSideProps doesn't rerun and the SSR meta stays in the first language. This refetches the meta for the URL's new language; on first load / hard reload the SSR seoData already matches the URL, so no request is made.
// fetchArg is what fetchSeo receives (a page name, or a slug); it defaults to the route's slug
export const useLocalizedSeoMeta = ({ keyPrefix, fetchArg, seoData, ssrLang, fetchSeo }) => {
  const { query } = useRouter();
  const urlLang = query?.lang;
  const arg = fetchArg ?? query?.slug;
  // Server mode only: a static export has no server-rendered meta to refresh, so it keeps the build-time tags instead of fetching them in the browser
  const needsRefetch = process.env.NEXT_PUBLIC_SEO === "true" && !!urlLang && urlLang !== ssrLang;

  const { data: refetchedSeo } = useQuery({
    queryKey: [keyPrefix, arg, urlLang],
    queryFn: () => fetchSeo(arg, urlLang),
    enabled: needsRefetch && !!arg,
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // with_seo=1 returns only id, slug_id and meta_* — already resolved for the Content-Language sent
  return (needsRefetch && getRecord(refetchedSeo)) || getRecord(seoData);
};
