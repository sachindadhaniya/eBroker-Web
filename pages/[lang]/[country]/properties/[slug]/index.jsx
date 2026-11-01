import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import MetaData from "@/components/meta/MetaData";
import ViewAllPropertyListingPage from "@/components/pagescomponents/ViewAllPropertyListingPage";
import React from "react";
import { ssrPrefetch } from "@/lib/ssrPrefetch";
import { createServerApiClient } from "@/api/serverApiClient";
import { getValidAuthToken } from "@/utils/serverAuthToken";
import { resolveLocaleAndCountryFromParams } from "@/utils/resolveLocaleAndCountryFromParams";
import { buildPropertyListFilters } from "@/utils/propertyListFilters";
import { buildPropertyApiParams } from "@/utils/helperFunction";
import { propertyListQueryDef, countByCityQueryDef } from "@/lib/propertyListQueries";
import { resolvedLocaleQueryDef, resolvedCountryIdQueryDef, webSettingsQueryDef, languageDataQueryDef, categoriesFilterQueryDef, advancedFilterDataQueryDef } from "@/lib/siteQueries";
import { storiesQueryDef } from "@/lib/storiesQueries";


// Same slug -> locked-filter mapping ViewAllPropertyListing.jsx uses on the client, so the SSR-prefetched query key always matches the one the client builds on hydration.
const lockedFilterForSlug = (slug) => {
  if (slug === "featured-properties") return "featured";
  if (slug === "most-viewed-properties") return "most_viewed";
  if (slug === "most-favourite-properties") return "most_liked";
  if (slug === "properties-nearby-city") return "location";
  if (slug === "curated-properties") return "curated";
  return null;
};

const PropertiesListRoute = ({ slug, seoData, pageName, lang }) => {
    const seo = useLocalizedSeoMeta({ keyPrefix: "seoSettings", fetchArg: slug, seoData, ssrLang: lang, fetchSeo: fetchSeoSettings });
  return (
    <div>
      <MetaData
        title={seo?.meta_title}
        description={seo?.meta_description}
        keywords={seo?.meta_keywords}
        ogImage={seo?.meta_image}
        pageName={pageName}
        structuredData={seo?.schema_markup}
      />
      <ViewAllPropertyListingPage />
    </div>
  );
};
let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async ({ params, query, req }) => {
    let { slug } = params;
    const urlSlug = slug;
    // lockedFilterForSlug must see the original slug — the American-spelling remap below is for the SEO API call only and doesn't match any of lockedFilterForSlug's cases, which would silently drop the lock.
    const locked = lockedFilterForSlug(slug);
    if (slug === "most-favourite-properties") {
      slug = "most-favorite-properties";
    }

    const { lang, activeCountryId } = await resolveLocaleAndCountryFromParams({ params, req });
    const authToken = getValidAuthToken(req);
    const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });
    // urlSlug, not slug — slug is remapped to the API's spelling above, which isn't the real URL.
    const pageName = `/${params.lang}/${params.country}/properties/${urlSlug}`;
    const seoData = await fetchSeoSettings(slug, lang);

    const limit = 12;

    const listingQueryDef =
      slug === "properties-nearby-city"
        ? countByCityQueryDef({ limit: String(limit), offset: "0" }, activeCountryId, lang, serverApi)
        : propertyListQueryDef(
            buildPropertyApiParams(
              buildPropertyListFilters({ query, lockedFilter: locked }),
              { sortBy: "", limit, offset: 0 }
            ),
            activeCountryId,
            lang,
            serverApi
          );

    const dehydratedState = await ssrPrefetch([
      listingQueryDef,
      resolvedLocaleQueryDef(lang),
      resolvedCountryIdQueryDef(activeCountryId),
      webSettingsQueryDef(),
      languageDataQueryDef(lang),
      categoriesFilterQueryDef(10, lang, serverApi),
      // ViewAllPropertyListing renders StoriesRail and PropertySideFilter on every slug except properties-nearby-city (that layout has no side filter/stories rail).
      ...(slug !== "properties-nearby-city"
        ? [
            storiesQueryDef({ category_id: "", limit: 20, isUserLoggedIn: Boolean(authToken), activeCountryId }, serverApi),
            advancedFilterDataQueryDef(lang, serverApi),
          ]
        : []),
    ]);

    return {
      props: {
        seoData,
        slug,
        pageName,
        dehydratedState,
        lang,
      },
    };
  };
}

export const getServerSideProps = serverSidePropsFunction;
export default PropertiesListRoute;
