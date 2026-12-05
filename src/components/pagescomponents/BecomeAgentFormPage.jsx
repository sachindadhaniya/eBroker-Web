import BecomeAgentForm from '../become-agent/BecomeAgentForm'
import BecomeAgentFooter from '../become-agent/BecomeAgentFooter'

const BecomeAgentFormPage = () => {
    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <main className="flex-grow">
                <BecomeAgentForm />
            </main>
            <BecomeAgentFooter />
        </div>
    )
}

export default BecomeAgentFormPage
