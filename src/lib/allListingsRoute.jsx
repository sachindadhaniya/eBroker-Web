import { fetchSeoSettings } from '@/api/fetchSeoSettings'
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta'
import MetaData from '@/components/meta/MetaData'
import ListingsPage from '@/components/pagescomponents/ListingsPage'
import { ssrPrefetch } from '@/lib/ssrPrefetch'
import { createServerApiClient } from '@/api/serverApiClient'
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams'
import { getValidAuthToken } from '@/utils/serverAuthToken'
import { categoriesListQueryDef, agentsListQueryDef, articlesListQueryDef, ssrAllListingsContextQueryDef } from '@/lib/allListingsQueries'
import { resolvedLocaleQueryDef, resolvedCountryIdQueryDef, webSettingsQueryDef, languageDataQueryDef } from '@/lib/siteQueries'

const Page = ({ seoData, pageName, slug, lang }) => {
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
            <ListingsPage slug={slug} />
        </div>
    )
}

// One factory for the three listing routes (agents/articles/categories), each of which fixes its own slug.
export const createAllListingsRoute = (slug) => {
    let getServerSideProps = null;
    if (process.env.NEXT_PUBLIC_SEO === "true") {
        getServerSideProps = async ({ params, query, req }) => {
            const resolvedSlug = slug;

            const { lang, activeCountryId } = await resolveLocaleAndCountryFromParams({ params, req });
            const authToken = getValidAuthToken(req);
            const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });
            const pageName = `/${params.lang}/${params.country}/${slug}`;
            const seoData = await fetchSeoSettings(slug, lang);

            const limit = 8; // matches AllListings.jsx's own `limit` constant
            const pageOneParams =
                resolvedSlug === "categories"
                    ? { limit: String(limit), offset: "0", passHasProperty: false, latitude: query?.latitude || "", longitude: query?.longitude || "", radius: query?.radius || "" }
                    : resolvedSlug === "agents"
                    ? { limit: String(limit), offset: "0" }
                    : { limit: String(limit), offset: "0", category_id: query?.category_id || "" };
            const pageOneQueryDef =
                resolvedSlug === "agents" ? agentsListQueryDef(pageOneParams, { activeLanguage: lang, activeCountryId, isUserLoggedIn: Boolean(authToken) }, serverApi)
                : resolvedSlug === "articles" ? articlesListQueryDef(pageOneParams, { activeLanguage: lang, activeCountryId }, serverApi)
                : categoriesListQueryDef(pageOneParams, { activeLanguage: lang, activeCountryId }, serverApi);

            const dehydratedState = await ssrPrefetch([
                pageOneQueryDef,
                ssrAllListingsContextQueryDef({ isUserLoggedIn: Boolean(authToken) }),
                resolvedLocaleQueryDef(lang),
                resolvedCountryIdQueryDef(activeCountryId),
                webSettingsQueryDef(),
                languageDataQueryDef(lang),
            ]);

            return {
                props: { seoData, slug, pageName, dehydratedState, lang },
            };
        };
    }

    // Slug is baked in so the page never depends on router.query.slug (absent during some client transitions).
    const RoutePage = (props) => <Page {...props} slug={slug} />;
    return { Page: RoutePage, getServerSideProps };
};
