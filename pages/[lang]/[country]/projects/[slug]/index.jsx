import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import MetaData from "@/components/meta/MetaData";
import ViewAllProjectListingPage from "@/components/pagescomponents/ViewAllProjectListingPage";
import React from "react";
import { ssrPrefetch } from "@/lib/ssrPrefetch";
import { createServerApiClient } from "@/api/serverApiClient";
import { getValidAuthToken } from "@/utils/serverAuthToken";
import { resolveLocaleAndCountryFromParams } from "@/utils/resolveLocaleAndCountryFromParams";
import { projectListingQueryDef } from "@/lib/projectListingQueries";
import { storiesQueryDef } from "@/lib/storiesQueries";
import { resolvedLocaleQueryDef, resolvedCountryIdQueryDef, webSettingsQueryDef, languageDataQueryDef, categoriesFilterQueryDef } from "@/lib/siteQueries";


// Same slug -> slugFlags mapping ViewAllProjectListing.jsx's getSlugFlags uses on the client, so the SSR-prefetched query key always matches the one the client builds on hydration.
const slugFlagsForSlug = (slug) => {
  if (slug === "featured-projects") return { promoted: 1, most_viewed: 0, most_liked: 0, admin_curated: 0 };
  if (slug === "most-viewed-projects") return { promoted: 0, most_viewed: 1, most_liked: 0, admin_curated: 0 };
  if (slug === "most-favourite-projects") return { promoted: 0, most_viewed: 0, most_liked: 1, admin_curated: 0 };
  if (slug === "curated-projects") return { promoted: 0, most_viewed: 0, most_liked: 0, admin_curated: 1 };
  return { promoted: 0, most_viewed: 0, most_liked: 0, admin_curated: 0 };
};

const ProjectsListRoute = ({ slug, seoData, pageName, lang }) => {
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
      <ViewAllProjectListingPage />
    </div>
  );
};

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async ({ params, query, req }) => {
    let { slug } = params;

    const { lang, activeCountryId } = await resolveLocaleAndCountryFromParams({ params, req });
    const authToken = getValidAuthToken(req);
    const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });
    const pageName = `/${params.lang}/${params.country}/projects/${slug}${query?.filters ? `?filters=${query.filters}` : ''}`;
    const seoData = await fetchSeoSettings(slug, lang);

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
export default ProjectsListRoute;
