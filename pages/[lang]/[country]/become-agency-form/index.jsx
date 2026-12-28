import MetaData from '@/components/meta/MetaData'
import dynamic from 'next/dynamic'
const BecomeAgencyFormPage = dynamic(() => import('@/components/pagescomponents/BecomeAgencyFormPage'), { ssr: false })

const index = () => {
    return (
        <div>
            <MetaData
                title='Become an Agency Form - Square29'
                description='Apply for agency accreditation on Square29. Connect your brokerage team, manage property portfolios, and close high-ticket property transactions.'
                keywords='become an agency form, agency registration, broker accreditation, join Square29'
                author={process.env.NEXT_PUBLIC_APPLICATION_NAME}
                pageName='/become-agency-form/'
            />
            <BecomeAgencyFormPage />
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
