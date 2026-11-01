import MetaData from '@/components/meta/MetaData'
import dynamic from 'next/dynamic'
const BecomeAgencyFormPage = dynamic(() => import('@/components/pagescomponents/BecomeAgencyFormPage'), { ssr: false })

const index = () => {
    return (
        <div>
            <MetaData
                title='Become an Agency Form - eBroker'
                description='Apply for agency accreditation on eBroker. Connect your brokerage team, manage property portfolios, and close high-ticket property transactions.'
                keywords='become an agency form, agency registration, broker accreditation, join eBroker'
                author={process.env.NEXT_PUBLIC_APPLICATION_NAME}
                pageName='/become-agency-form/?lang=en'
            />
            <BecomeAgencyFormPage />
        </div>
    )
}

export default index

