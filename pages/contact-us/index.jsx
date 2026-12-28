import { contextSignal, loadContactProjectsSsr } from '@/lib/contactProjectsSsr';
import MetaData from "@/components/meta/MetaData";
import ContactUsPage from "@/components/pagescomponents/ContactUsPage";
import { fetchDefaultLocale } from '@/api/fetchDefaultLocale';

const index = ({ seoData, pageName = "/contact-us/" }) => {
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
      <ContactUsPage />
    </div>
  );
};

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    const { query, req } = context;

    let lang = query?.lang || req.cookies?.lang;
    if (!lang) {
      lang = (await fetchDefaultLocale(contextSignal())) || "en";
    }
    const pageName = `/contact-us/?lang=${lang}`;

    const { seoData, dehydratedState } = await loadContactProjectsSsr({ page: 'contact-us', lang });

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

export default index;
