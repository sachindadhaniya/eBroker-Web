import MetaData from "@/components/meta/MetaData";
import PostPropertyPage from "@/components/pagescomponents/PostPropertyPage";

const Page = () => {
  return (
    <>
      <MetaData
        title="Sell or Rent Property Online Faster - Post Free Property Listing"
        description="Post your property for free on Square29. Reach 1 Lakh+ verified buyers and tenants with zero brokerage."
        keywords="post property, free property listing, sell property online, rent flat, post house for sale"
        pageName="post-property"
      />
      <PostPropertyPage />
    </>
  );
};

export default Page;
