import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import MetaData from "@/components/meta/MetaData";
import AboutUsPage from "@/components/pagescomponents/AboutUsPage";
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { createServerApiClient } from '@/api/serverApiClient';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';
import { aboutUsQueryDef } from '@/lib/staticContentQueries';
import { resolvedLocaleQueryDef, webSettingsQueryDef, languageDataQueryDef } from '@/lib/siteQueries';

const AboutUsRoute = ({ seoData, pageName = "/about-us/", lang }) => {
    const seo = useLocalizedSeoMeta({ keyPrefix: "seoSettings", fetchArg: "about-us", seoData, ssrLang: lang, fetchSeo: fetchSeoSettings });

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
      <AboutUsPage />
    </div>
  );
};

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    const { params, req } = context;

    const { lang } = await resolveLocaleAndCountryFromParams({ params, req });
    const serverApi = createServerApiClient({ locale: lang });
    const pageName = `/${params.lang}/${params.country}/about-us`;

    const seoData = await fetchSeoSettings("about-us", lang);

    const dehydratedState = await ssrPrefetch([
      aboutUsQueryDef(lang, serverApi),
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

export default AboutUsRoute;
