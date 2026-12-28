import MetaData from '@/components/meta/MetaData'
import dynamic from 'next/dynamic'
const BecomeBuilderFormPage = dynamic(() => import('@/components/pagescomponents/BecomeBuilderFormPage'), { ssr: false })

const index = () => {
    return (
        <div>
            <MetaData
                title='Become a Builder Form - Square29'
                description='Join Square29 as a builder and unlock a world of opportunities in the real estate market. Connect with clients, showcase your projects, and grow your business with our powerful platform.'
                keywords='become a builder, real estate builder, join Square29, project showcases, builder platform'
                author={process.env.NEXT_PUBLIC_APPLICATION_NAME}
                pageName='/become-builder-form/'
            />
            <BecomeBuilderFormPage />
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
