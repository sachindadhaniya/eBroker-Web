import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import MetaData from '@/components/meta/MetaData'
import MorePagesPage from '@/components/pagescomponents/MorePagesPage'
import React from 'react'
import { ssrPrefetch } from '@/lib/ssrPrefetch'
import { createServerApiClient } from '@/api/serverApiClient'
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams'
import { morePagesQueryDef } from '@/lib/morePagesQueries'
import { resolvedLocaleQueryDef, webSettingsQueryDef, languageDataQueryDef } from '@/lib/siteQueries'

const MorePagesRoute = ({ seoData, pageName, lang }) => {
    const seo = useLocalizedSeoMeta({
        keyPrefix: "seoSettings",
        seoData,
        ssrLang: lang,
        // The catch-all slug is an array; the API wants the first segment with dashes as "+"
        fetchSeo: (slug, urlLang) => fetchSeoSettings((Array.isArray(slug) ? slug[0] : slug)?.split("-").join("+"), urlLang),
    });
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
            <MorePagesPage />
        </div>
    )
}
let serverSidePropsFunction = null;

if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        const { params, req } = context;
        const slugValue = params?.slug[0];

        const { lang } = await resolveLocaleAndCountryFromParams({ params, req });
        const serverApi = createServerApiClient({ locale: lang });
        const pageName = `/${params.lang}/${params.country}/more-pages/${slugValue}`;

        const seoData = await fetchSeoSettings(slugValue?.split("-").join("+"), lang);

        const dehydratedState = await ssrPrefetch([
            morePagesQueryDef(slugValue, lang, serverApi),
            resolvedLocaleQueryDef(lang),
            webSettingsQueryDef(),
            languageDataQueryDef(lang),
        ]);

        return {
            props: {
                seoData,
                pageName,
                dehydratedState,
                lang,
            },
        };
    };
}
export const getServerSideProps = serverSidePropsFunction;
export default MorePagesRoute