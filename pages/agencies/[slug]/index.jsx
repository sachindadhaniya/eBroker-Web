import dynamic from 'next/dynamic';
import Head from 'next/head';

const AgencyDetailsPage = dynamic(
    () => import('@/components/pagescomponents/AgencyDetailsPage'),
    { ssr: false }
);

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        return { props: {} };
    };
}
export const getServerSideProps = serverSidePropsFunction;

export default function AgencyPage() {
    return (
        <>
            <Head>
                <title>Agency Profile | Verified Real Estate Agency</title>
                <meta name="description" content="Browse verified real estate agencies, certified brokers, RERA registrations, and active property portfolios." />
            </Head>
            <AgencyDetailsPage />
        </>
    );
}
