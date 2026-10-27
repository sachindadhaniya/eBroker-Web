import dynamic from 'next/dynamic';
import Head from 'next/head';

const AgencyDetailsPage = dynamic(
    () => import('@/components/pagescomponents/AgencyDetailsPage'),
    { ssr: false }
);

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
