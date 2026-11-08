import MetaData from "@/components/meta/MetaData";
import ComparePropertyPage from "@/components/pagescomponents/ComparePropertyPage";

const index = () => {
  return (
    <div>
      <MetaData
        title={`Compare Properties - ${process.env.NEXT_PUBLIC_META_TITLE}`}
        description={process.env.NEXT_PUBLIC_META_DESCRIPTION}
        keywords={process.env.NEXT_PUBLIC_META_KEYWORD}
        pageName="/compare-properties/"
      />
      <ComparePropertyPage />
    </div>
  );
};

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    return {
      props: {},
    };
  };
}
export const getServerSideProps = serverSidePropsFunction;

export default index;
