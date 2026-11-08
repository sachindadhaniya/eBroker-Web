import MetaData from '@/components/meta/MetaData'
import dynamic from 'next/dynamic'
import React from 'react'
const PaymentCheckPage = dynamic(() => import('@/components/pagescomponents/PaymentCheckPage'), { ssr: false })

const index = () => {
    return (
        <div>
            <MetaData
                title={`Payment - ${process.env.NEXT_PUBLIC_META_TITLE}`}
                description={process.env.NEXT_PUBLIC_META_DESCRIPTION}
                keywords={process.env.NEXT_PUBLIC_META_KEYWORD}
                pageName="/payment/"
            />
            <PaymentCheckPage />
        </div>
    )
}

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