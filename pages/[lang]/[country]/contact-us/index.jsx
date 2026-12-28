import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import MetaData from "@/components/meta/MetaData";
import ContactUsPage from "@/components/pagescomponents/ContactUsPage";
import { contextSignal, loadContactProjectsSsr } from '@/lib/contactProjectsSsr';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';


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

    const { lang } = await resolveLocaleAndCountryFromParams({ params, req, signal: contextSignal() });
    const pageName = `/${params.lang}/${params.country}/contact-us`;

    const { seoData, dehydratedState } = await loadContactProjectsSsr({ page: 'contact-us', lang, localized: true });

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
