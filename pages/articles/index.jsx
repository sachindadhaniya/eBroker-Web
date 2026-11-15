import { createAllListingsRoute } from "@/lib/allListingsRoute";

const { Page, getServerSideProps: serverSidePropsFunction } = createAllListingsRoute("articles");

export const getServerSideProps = serverSidePropsFunction;
export default Page;
