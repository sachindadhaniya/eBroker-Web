import BecomeAgencyForm from '../become-agency/BecomeAgencyForm'
import BecomeAgencyFooter from '../become-agency/BecomeAgencyFooter'

const BecomeAgencyFormPage = () => {
    return (
        <div className="flex flex-col min-h-screen bg-gray-50">
            <main className="flex-grow">
                <BecomeAgencyForm />
            </main>
            <BecomeAgencyFooter />
        </div>
    )
}

export default BecomeAgencyFormPage

