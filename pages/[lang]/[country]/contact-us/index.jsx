import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import MetaData from "@/components/meta/MetaData";
import ContactUsPage from "@/components/pagescomponents/ContactUsPage";
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { createServerApiClient } from '@/api/serverApiClient';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';
import { resolvedLocaleQueryDef, webSettingsQueryDef, languageDataQueryDef } from '@/lib/siteQueries';


const ContactUsRoute = ({ seoData, pageName = "/contact-us/", lang }) => {
    const seo = useLocalizedSeoMeta({ keyPrefix: "seoSettings", fetchArg: "contact-us", seoData, ssrLang: lang, fetchSeo: fetchSeoSettings });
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
      <ContactUsPage />
    </div>
  );
};

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    const { params, req } = context;

    const { lang } = await resolveLocaleAndCountryFromParams({ params, req });
    const pageName = `/${params.lang}/${params.country}/contact-us`;

    const seoData = await fetchSeoSettings("contact-us", lang);

    const dehydratedState = await ssrPrefetch([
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

export default ContactUsRoute;
