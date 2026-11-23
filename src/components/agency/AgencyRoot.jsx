"use client";

import React from "react";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";

const AgencyDashboard = dynamic(() => import("./AgencyDashboard"), { ssr: false });
const AgencyProfilePage = dynamic(() => import("./AgencyProfilePage"), { ssr: false });
const AgencyFleetPage = dynamic(() => import("./AgencyFleetPage"), { ssr: false });
const AgencyInvitePage = dynamic(() => import("./AgencyInvitePage"), { ssr: false });
const AgencyBranchesPage = dynamic(() => import("./AgencyBranchesPage"), { ssr: false });
const AgencyPropertiesPage = dynamic(() => import("./AgencyPropertiesPage"), { ssr: false });
const AgencyQuotaPage = dynamic(() => import("./AgencyQuotaPage"), { ssr: false });
const AgencyMlsPage = dynamic(() => import("./AgencyMlsPage"), { ssr: false });
const AgencyLeadsPage = dynamic(() => import("./AgencyLeadsPage"), { ssr: false });
const AgencyCommissionsPage = dynamic(() => import("./AgencyCommissionsPage"), { ssr: false });
const AgencySlaLeadsPage = dynamic(() => import("./AgencySlaLeadsPage"), { ssr: false });
const AgencyBuyerUnlocksPage = dynamic(() => import("./AgencyBuyerUnlocksPage"), { ssr: false });
const AgencyNriConciergePage = dynamic(() => import("./AgencyNriConciergePage"), { ssr: false });
const AgencyBookingsPage = dynamic(() => import("./AgencyBookingsPage"), { ssr: false });
const AgencyWatermarkPage = dynamic(() => import("./AgencyWatermarkPage"), { ssr: false });
const AgencyStoriesPage = dynamic(() => import("./AgencyStoriesPage"), { ssr: false });
const PortalQuoteDesk = dynamic(() => import("@/components/portal/PortalQuoteDesk"), { ssr: false });
const PortalCollectionDesk = dynamic(() => import("@/components/portal/PortalCollectionDesk"), { ssr: false });
const PortalCommissionDesk = dynamic(() => import("@/components/portal/PortalCommissionDesk"), { ssr: false });

// Agent-level features ported for full parity
const AgentProjects = dynamic(() => import("@/components/agent/AgentProjects"), { ssr: false });
const AddProject = dynamic(() => import("@/components/agent/project/AddProject"), { ssr: false });
const EditProject = dynamic(() => import("@/components/agent/project/EditProject"), { ssr: false });
const AddProperty = dynamic(() => import("@/components/agent/property/AddProperty"), { ssr: false });
const EditProperty = dynamic(() => import("@/components/agent/property/EditProperty"), { ssr: false });
const AgentAdvertisement = dynamic(() => import("@/components/agent/AgentAdvertisement"), { ssr: false });
const InterestedUsersTable = dynamic(() => import("@/components/agent/InterestedUsersTable"), { ssr: false });
const AgentAppointmentConfiguration = dynamic(() => import("@/components/agent/AgentAppointmentConfiguration"), { ssr: false });
const AgentFollowers = dynamic(() => import("@/components/agent/AgentFollowers"), { ssr: false });
const AgentChat = dynamic(() => import("@/components/agent/AgentChat"), { ssr: false });
const AgentNotifications = dynamic(() => import("@/components/agent/AgentNotifications"), { ssr: false });
const AgentPackages = dynamic(() => import("@/components/agent/AgentPackages"), { ssr: false });
const AgentSubscription = dynamic(() => import("@/components/agent/AgentSubscription"), { ssr: false });
const AgentTransactionHistory = dynamic(() => import("@/components/agent/AgentTransactionHistory"), { ssr: false });
const AgentVerificationForm = dynamic(() => import("@/components/agent/AgentVerificationForm"), { ssr: false });

export default function AgencyRoot({ notificationData }) {
  const router = useRouter();
  const { slug = [] } = router.query;
  const slugArray = Array.isArray(slug) ? slug : [slug];
  const section = slugArray[0] || "dashboard";
  const params = slugArray.slice(1);

  const componentMap = {
    "dashboard": AgencyDashboard,
    "profile": AgencyProfilePage,
    "agents": AgencyFleetPage,
    "invite": AgencyInvitePage,
    "branches": AgencyBranchesPage,
    "properties": AgencyPropertiesPage,
    "quota": AgencyQuotaPage,
    "mls": AgencyMlsPage,
    "leads": AgencyLeadsPage,
    "quotes": () => <PortalQuoteDesk role="agency" />,
    "collections": () => <PortalCollectionDesk role="agency" />,
    "commissions": () => <AgencyCommissionsPage defaultTab="COMMISSIONS" />,
    "channel-partners": () => <AgencyCommissionsPage defaultTab="EMPANELMENTS" />,
    "sla-leads": AgencySlaLeadsPage,
    "lead-access": AgencyBuyerUnlocksPage,
    "nri-concierge": AgencyNriConciergePage,
    "bookings": AgencyBookingsPage,
    "watermark": AgencyWatermarkPage,
    "stories": AgencyStoriesPage,
    "projects": AgentProjects,
    "add-project": AddProject,
    "edit-project": EditProject,
    "add-property": AddProperty,
    "edit-property": EditProperty,
    "advertisement": AgentAdvertisement,
    "interested": InterestedUsersTable,
    "appointment-settings": AgentAppointmentConfiguration,
    "followers": AgentFollowers,
    "chat": AgentChat,
    "notifications": AgentNotifications,
    "packages": AgentPackages,
    "subscription": AgentSubscription,
    "transaction-history": AgentTransactionHistory,
    "verification-form": AgentVerificationForm
  };

  const Component = componentMap[section] || AgencyDashboard;

  return (
    <Component
      params={params}
      notificationData={notificationData}
      allowedChatTabs={["received"]}
      defaultChatTab="received"
    />
  );
}

