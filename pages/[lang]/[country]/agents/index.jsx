import { createAllListingsRoute } from "@/lib/allListingsRoute";

const { Page, getServerSideProps: serverSidePropsFunction } = createAllListingsRoute("agents");

export const getServerSideProps = serverSidePropsFunction;
export default Page;
