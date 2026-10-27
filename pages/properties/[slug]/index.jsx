import MetaData from "@/components/meta/MetaData";
import ViewAllPropertyListingPage from "@/components/pagescomponents/ViewAllPropertyListingPage";
import React from "react";
import axios from "axios";
import { GET_SEO_SETTINGS } from "@/api/apiEndpoints";
import { ssrPrefetch } from "@/lib/ssrPrefetch";
import { createServerApiClient } from "@/api/serverApiClient";
import { getValidAuthToken } from "@/utils/serverAuthToken";
import { fetchDefaultLocale } from "@/api/fetchDefaultLocale";
import { buildPropertyListFilters } from "@/utils/propertyListFilters";
import { buildPropertyApiParams } from "@/utils/helperFunction";
import { propertyListQueryDef, countByCityQueryDef } from "@/lib/propertyListQueries";
import { resolvedLocaleQueryDef, resolvedCountryIdQueryDef, webSettingsQueryDef, languageDataQueryDef, categoriesFilterQueryDef, advancedFilterDataQueryDef } from "@/lib/siteQueries";
import { storiesQueryDef } from "@/lib/storiesQueries";

const fetchDataFromSeo = async (page) => {
  try {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_SEO_SETTINGS}?page=${page}`
    );

    const SEOData = response.data;


    return SEOData;
  } catch (error) {
    console.error("Error fetching data:", error);
    return null;
  }
};

// Same slug -> locked-filter mapping ViewAllPropertyListing.jsx uses on the client, so the SSR-prefetched query key always matches the one the client builds on hydration.
const lockedFilterForSlug = (slug) => {
  if (slug === "featured-properties") return "featured";
  if (slug === "most-viewed-properties") return "most_viewed";
  if (slug === "most-favourite-properties") return "most_liked";
  if (slug === "properties-nearby-city") return "location";
  if (slug === "curated-properties") return "curated";
  return null;
};

const index = ({ slug, seoData, pageName }) => {
  return (
    <div>
      <MetaData
        title={seoData?.data?.[0]?.title}
        description={seoData?.data?.[0]?.description}
        keywords={seoData?.data?.[0]?.keywords}
        ogImage={seoData?.data?.[0]?.image}
        pageName={pageName}
        structuredData={seoData?.data?.[0]?.schema_markup}
      />
      <ViewAllPropertyListingPage />
    </div>
  );
};
let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async ({ params, query, req }) => {
    let { slug } = params;
    // lockedFilterForSlug must see the original slug — the American-spelling remap below is for the SEO API call only and doesn't match any of lockedFilterForSlug's cases, which would silently drop the lock.
    const locked = lockedFilterForSlug(slug);
    if (slug === "most-favourite-properties") {
      slug = "most-favorite-properties";
    }

    let lang = query?.lang || req.cookies?.lang;
    if (!lang) {
      lang = (await fetchDefaultLocale()) || "en";
    }
    const activeCountryId = req.cookies?.country_id || "";
    const authToken = getValidAuthToken(req);
    const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });
    const pageName = `/properties/${slug}/?lang=${lang}`;
    const seoData = await fetchDataFromSeo(slug);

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
export default index;
