import BecomeBuilderForm from '../become-builder/BecomeBuilderForm'
import BecomeBuilderFooter from '../become-builder/BecomeBuilderFooter'

const BecomeBuilderFormPage = () => {
    return (
        <div className="flex flex-col min-h-screen bg-gray-50">
            <main className="flex-grow">
                <BecomeBuilderForm />
            </main>
            <BecomeBuilderFooter />
        </div>
    )
}

export default BecomeBuilderFormPage
