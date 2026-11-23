"use client"
import PortalLeadDesk from '@/components/portal/PortalLeadDesk';
import PortalQuoteDesk from '@/components/portal/PortalQuoteDesk';
import PortalCollectionDesk from '@/components/portal/PortalCollectionDesk';
import PortalCommissionDesk from '@/components/portal/PortalCommissionDesk';
import { useRouter } from 'next/router'
import AgentAdvertisement from './AgentAdvertisement'
import AgentProjects from './AgentProjects'
import AgentChat from './AgentChat'
import AgentProfile from './AgentProfile'
import AgentNotifications from './AgentNotifications'
import AgentSubscription from './AgentSubscription'
import AgentTransactionHistory from './AgentTransactionHistory'
import AgentVerificationForm from './AgentVerificationForm'
import AddProperty from './property/AddProperty'
import EditProperty from './property/EditProperty'
import AddProject from './project/AddProject'
import EditProject from './project/EditProject'
import InterestedUsersTable from './InterestedUsersTable'
import AgentAppointmentConfiguration from './AgentAppointmentConfiguration'
import NewAgentDashboard from './NewAgentDashboard'
import AgentAppointmentBookings from './AgentAppointmentBookings'
import AgentProperties from './AgentProperties'
import AgentPackages from './AgentPackages'
import AgentWatermarkSettings from './AgentWatermarkSettings'
import AgentStories from './AgentStories'
import AgentFollowers from './AgentFollowers'
import AgentSlaLeadsPage from './AgentSlaLeadsPage'
import AgentBuyerUnlocksPage from './AgentBuyerUnlocksPage'
import AgentNriConciergePage from './AgentNriConciergePage'
import AgentRequirementsPage from './AgentRequirementsPage'
import AgencyMlsPage from '@/components/agency/AgencyMlsPage'


// Root component to render the agent dashboard related pages
const AgentRoot = ({ notificationData }) => {
    const router = useRouter()
    const { slug = [] } = router.query;

    // Convert slug to array if it's not already
    const slugArray = Array.isArray(slug) ? slug : [slug];

    // Get the main section from the first part of the slug
    const mainSection = slugArray[0];

    // For dynamic routes like edit-property/[propertySlug], pass the additional params to the component
    const params = slugArray.slice(1);


    // Component mapping object for more efficient routing
    const componentMap = {
        "leads": () => <PortalLeadDesk role="agent" />,
        "quotes": () => <PortalQuoteDesk role="agent" />,
        "collections": () => <PortalCollectionDesk role="agent" />,
        "commissions": () => <PortalCommissionDesk role="agent" />,
        "requirements": AgentRequirementsPage,
        "mls": AgencyMlsPage,
        "dashboard": NewAgentDashboard,
        "advertisement": AgentAdvertisement,
        "properties": AgentProperties,
        "projects": AgentProjects,
        "chat": AgentChat,
        "profile": AgentProfile,
        "notifications": AgentNotifications,
        "subscription": AgentSubscription,
        "transaction-history": AgentTransactionHistory,
        "verification-form": AgentVerificationForm,
        "add-property": AddProperty,
        "edit-property": EditProperty,
        "add-project": AddProject,
        "edit-project": EditProject,
        "interested": InterestedUsersTable,
        "bookings": AgentAppointmentBookings,
        "appointment-settings": AgentAppointmentConfiguration,
        "packages": AgentPackages,
        "watermark-settings": AgentWatermarkSettings,
        "stories": AgentStories,
        "followers": AgentFollowers,
        "sla-leads": AgentSlaLeadsPage,
        "lead-access": AgentBuyerUnlocksPage,
        "nri-concierge": AgentNriConciergePage
    }


    // Get the Component to render based on the main section
    const Component = componentMap[mainSection]

    // Return the component if it exists with any additional params (e.g. propertySlug for EditProperty)
    return Component ? (
        <Component
            params={params}
            notificationData={notificationData}
            allowedChatTabs={["received"]}
            defaultChatTab="received"
        />
    ) : null
}

export default AgentRoot