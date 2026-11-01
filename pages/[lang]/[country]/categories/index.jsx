import { createAllListingsRoute } from "@/lib/allListingsRoute";

const { Page, getServerSideProps: serverSidePropsFunction } = createAllListingsRoute("categories");

export const getServerSideProps = serverSidePropsFunction;
export default Page;
