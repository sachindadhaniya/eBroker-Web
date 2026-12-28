import MetaData from '@/components/meta/MetaData'
import dynamic from 'next/dynamic'
const BecomeAgentFormPage = dynamic(() => import('@/components/pagescomponents/BecomeAgentFormPage'), { ssr: false })

const index = () => {
    return (
        <div>
            <MetaData
                title='Become an Agent Form - Square29'
                description='Join Square29 as an agent and unlock a world of opportunities in the real estate market. Connect with clients, access exclusive listings, and grow your business with our powerful platform.'
                keywords='become an agent, real estate agent, join Square29, real estate opportunities, agent platform'
                author={process.env.NEXT_PUBLIC_APPLICATION_NAME}
                pageName='/become-agent-form/'
            />
            <BecomeAgentFormPage />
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