import BecomeAgencyForm from '../become-agency/BecomeAgencyForm'
import BecomeAgencyFooter from '../become-agency/BecomeAgencyFooter'

const BecomeAgencyFormPage = () => {
    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <main className="flex-grow">
                <BecomeAgencyForm />
            </main>
            <BecomeAgencyFooter />
        </div>
    )
}

export default BecomeAgencyFormPage

