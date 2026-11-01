import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import MetaData from "@/components/meta/MetaData";
import PrivacyPolicyPage from "@/components/pagescomponents/PrivacyPolicyPage";
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { createServerApiClient } from '@/api/serverApiClient';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';
import { privacyPolicyQueryDef } from '@/lib/staticContentQueries';
import { resolvedLocaleQueryDef, webSettingsQueryDef, languageDataQueryDef } from '@/lib/siteQueries';

const PrivacyPolicyRoute = ({ seoData, pageName = "/privacy-policy/", lang }) => {
    const seo = useLocalizedSeoMeta({ keyPrefix: "seoSettings", fetchArg: "privacy-policy", seoData, ssrLang: lang, fetchSeo: fetchSeoSettings });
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
      <PrivacyPolicyPage />
    </div>
  );
};

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    const { params, req } = context;

    const { lang } = await resolveLocaleAndCountryFromParams({ params, req });
    const serverApi = createServerApiClient({ locale: lang });
    const pageName = `/${params.lang}/${params.country}/privacy-policy`;

    const seoData = await fetchSeoSettings("privacy-policy", lang);

    const dehydratedState = await ssrPrefetch([
      privacyPolicyQueryDef(lang, serverApi),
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

export default PrivacyPolicyRoute;
