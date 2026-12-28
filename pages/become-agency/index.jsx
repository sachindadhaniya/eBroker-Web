import MetaData from '@/components/meta/MetaData'
import dynamic from 'next/dynamic'
const BecomeAgencyPage = dynamic(() => import('@/components/pagescomponents/BecomeAgencyPage'), { ssr: false })

const index = () => {
    return (
        <div>
            <MetaData
                title='Become an Agency - Square29'
                description='Join Square29 as an accredited Real Estate Agency. Scale your brokerage, manage team agents, track shared leads, and broadcast verified listings.'
                keywords='become an agency, real estate agency, broker network, join Square29, agency platform'
                author={process.env.NEXT_PUBLIC_APPLICATION_NAME}
                pageName='/become-agency/?lang=en'
            />
            <BecomeAgencyPage />
        </div>
    )
}

export default index

