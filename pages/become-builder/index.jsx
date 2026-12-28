import MetaData from '@/components/meta/MetaData'
import dynamic from 'next/dynamic'
const BecomeBuilderPage = dynamic(() => import('@/components/pagescomponents/BecomeBuilderPage'), { ssr: false })

const index = () => {
    return (
        <div>
            <MetaData
                title='Become a Builder - Square29'
                description='Join Square29 as a builder and unlock a world of opportunities in the real estate market. Connect with clients, showcase your projects, and grow your business with our powerful platform.'
                keywords='become a builder, real estate builder, join Square29, project showcases, builder platform'
                author={process.env.NEXT_PUBLIC_APPLICATION_NAME}
                pageName='/become-builder/?lang=en'
            />
            <BecomeBuilderPage />
        </div>
    )
}

export default index
