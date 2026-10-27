import MetaData from "@/components/meta/MetaData";
import ViewAllProjectListingPage from "@/components/pagescomponents/ViewAllProjectListingPage";
import React from "react";
import axios from "axios";
import { GET_SEO_SETTINGS } from "@/api/apiEndpoints";
import { ssrPrefetch } from "@/lib/ssrPrefetch";
import { createServerApiClient } from "@/api/serverApiClient";
import { getValidAuthToken } from "@/utils/serverAuthToken";
import { fetchDefaultLocale } from "@/api/fetchDefaultLocale";
import { projectListingQueryDef } from "@/lib/projectListingQueries";
import { storiesQueryDef } from "@/lib/storiesQueries";
import { resolvedLocaleQueryDef, resolvedCountryIdQueryDef, webSettingsQueryDef, languageDataQueryDef, categoriesFilterQueryDef } from "@/lib/siteQueries";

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

// Same slug -> slugFlags mapping ViewAllProjectListing.jsx's getSlugFlags uses on the client, so the SSR-prefetched query key always matches the one the client builds on hydration.
const slugFlagsForSlug = (slug) => {
  if (slug === "featured-projects") return { promoted: 1, most_viewed: 0, most_liked: 0, admin_curated: 0 };
  if (slug === "most-viewed-projects") return { promoted: 0, most_viewed: 1, most_liked: 0, admin_curated: 0 };
  if (slug === "most-favourite-projects") return { promoted: 0, most_viewed: 0, most_liked: 1, admin_curated: 0 };
  if (slug === "curated-projects") return { promoted: 0, most_viewed: 0, most_liked: 0, admin_curated: 1 };
  return { promoted: 0, most_viewed: 0, most_liked: 0, admin_curated: 0 };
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
      <ViewAllProjectListingPage />
    </div>
  );
};

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async ({ params, query, req }) => {
    let { slug } = params;

    let lang = query?.lang || req.cookies?.lang;
    if (!lang) {
      lang = (await fetchDefaultLocale()) || "en";
    }
    const activeCountryId = req.cookies?.country_id || "";
    const authToken = getValidAuthToken(req);
    const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });
    const pageName = `/projects/${slug}/?lang=${lang}&filters=${query?.filters || ''}`;
    const seoData = await fetchDataFromSeo(slug);

    const slugFlags = slugFlagsForSlug(slug);
    const limit = 12;

    // Mirrors ViewAllProjectListing.jsx's default (no explicit query.filters) filter state exactly, with the slug's flags baked in.
    const defaultFilters = {
      keywords: "", category_id: "", city: "", state: "", country: "",
      posted_since: "", latitude: "", longitude: "", radius: "",
      promoted: slugFlags.promoted, is_premium: 0,
      most_viewed: slugFlags.most_viewed, most_liked: slugFlags.most_liked,
      admin_curated: slugFlags.admin_curated,
      project_type: "",
    };

    const dehydratedState = await ssrPrefetch([
      projectListingQueryDef(defaultFilters, { latitude: "", longitude: "", radius: "", limit, offset: 0, slugFlags }, activeCountryId, lang, serverApi),
      storiesQueryDef({ category_id: "", limit: 20, isUserLoggedIn: Boolean(authToken), activeCountryId }, serverApi),
      resolvedLocaleQueryDef(lang),
      resolvedCountryIdQueryDef(activeCountryId),
      webSettingsQueryDef(),
      languageDataQueryDef(lang),
      categoriesFilterQueryDef(10, lang, serverApi),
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
