"use client";

import React from "react";
import PortalLeadDesk from '@/components/portal/PortalLeadDesk';
import PortalBookingDesk from '@/components/portal/PortalBookingDesk';
import PortalQuoteDesk from '@/components/portal/PortalQuoteDesk';
import PortalCollectionDesk from '@/components/portal/PortalCollectionDesk';
import PortalCommissionDesk from '@/components/portal/PortalCommissionDesk';
import { useRouter } from "next/router";
import dynamic from "next/dynamic";

// Builder developer tools
const BuilderDashboard = dynamic(() => import("./BuilderDashboard"), { ssr: false });
const BuilderProfilePage = dynamic(() => import("./BuilderProfilePage"), { ssr: false });
const BuilderKycPage = dynamic(() => import("./BuilderKycPage"), { ssr: false });
const BuilderMatrixPage = dynamic(() => import("./BuilderMatrixPage"), { ssr: false });
const BuilderFloorPlansPage = dynamic(() => import("./BuilderFloorPlansPage"), { ssr: false });
const BuilderTimelinePage = dynamic(() => import("./BuilderTimelinePage"), { ssr: false });
const BuilderClpPage = dynamic(() => import("./BuilderClpPage"), { ssr: false });
const BuilderTeamPage = dynamic(() => import("./BuilderTeamPage"), { ssr: false });
const BuilderPartnersPage = dynamic(() => import("./BuilderPartnersPage"), { ssr: false });
const BuilderAppointmentsPage = dynamic(() => import("./BuilderAppointmentsPage"), { ssr: false });
const BuilderCrmWebhooksPage = dynamic(() => import("./BuilderCrmWebhooksPage"), { ssr: false });
const BuilderStoriesPage = dynamic(() => import("./BuilderStoriesPage"), { ssr: false });
const BuilderWatermarkPage = dynamic(() => import("./BuilderWatermarkPage"), { ssr: false });

// Production Agent-level features ported for complete parity
const AgentProjects = dynamic(() => import("@/components/agent/AgentProjects"), { ssr: false });
const AddProject = dynamic(() => import("@/components/agent/project/AddProject"), { ssr: false });
const EditProject = dynamic(() => import("@/components/agent/project/EditProject"), { ssr: false });
const AgentProperties = dynamic(() => import("@/components/agent/AgentProperties"), { ssr: false });
const AddProperty = dynamic(() => import("@/components/agent/property/AddProperty"), { ssr: false });
const EditProperty = dynamic(() => import("@/components/agent/property/EditProperty"), { ssr: false });
const AgentAdvertisement = dynamic(() => import("@/components/agent/AgentAdvertisement"), { ssr: false });
const AgentSlaLeadsPage = dynamic(() => import("@/components/agent/AgentSlaLeadsPage"), { ssr: false });
const AgentBuyerUnlocksPage = dynamic(() => import("@/components/agent/AgentBuyerUnlocksPage"), { ssr: false });
const AgentNriConciergePage = dynamic(() => import("@/components/agent/AgentNriConciergePage"), { ssr: false });
const InterestedUsersTable = dynamic(() => import("@/components/agent/InterestedUsersTable"), { ssr: false });
const AgentAppointmentConfiguration = dynamic(() => import("@/components/agent/AgentAppointmentConfiguration"), { ssr: false });
const AgentFollowers = dynamic(() => import("@/components/agent/AgentFollowers"), { ssr: false });
const AgentChat = dynamic(() => import("@/components/agent/AgentChat"), { ssr: false });
const AgentNotifications = dynamic(() => import("@/components/agent/AgentNotifications"), { ssr: false });
const AgentPackages = dynamic(() => import("@/components/agent/AgentPackages"), { ssr: false });
const AgentSubscription = dynamic(() => import("@/components/agent/AgentSubscription"), { ssr: false });
const AgentTransactionHistory = dynamic(() => import("@/components/agent/AgentTransactionHistory"), { ssr: false });

export default function BuilderRoot({ notificationData }) {
  const router = useRouter();
  const { slug = [] } = router.query;
  const slugArray = Array.isArray(slug) ? slug : [slug];
  const section = slugArray[0] || "dashboard";
  const params = slugArray.slice(1);

  const componentMap = {
    "leads": () => <PortalLeadDesk role="builder" />,
        "dashboard": BuilderDashboard,
    "profile": BuilderProfilePage,
    "kyc": BuilderKycPage,
    "projects": AgentProjects,
    "add-project": AddProject,
    "edit-project": EditProject,
    "properties": AgentProperties,
    "add-property": AddProperty,
    "edit-property": EditProperty,
    "matrix": BuilderMatrixPage,
    "floor-plans": BuilderFloorPlansPage,
    "timeline": BuilderTimelinePage,
    "clp": BuilderClpPage,
    "bookings": () => <PortalBookingDesk role="builder" />,
    "quotes": () => <PortalQuoteDesk role="builder" />,
    "collections": () => <PortalCollectionDesk role="builder" />,
    "commissions": () => <PortalCommissionDesk role="builder" />,
    "team": BuilderTeamPage,
    "channel-partners": BuilderPartnersPage,
    "webhooks": BuilderCrmWebhooksPage,
    "sla-leads": AgentSlaLeadsPage,
    "lead-access": AgentBuyerUnlocksPage,
    "nri-concierge": AgentNriConciergePage,
    "interested": InterestedUsersTable,
    "appointments": BuilderAppointmentsPage,
    "appointment-settings": AgentAppointmentConfiguration,
    "chat": AgentChat,
    "notifications": AgentNotifications,
    "stories": BuilderStoriesPage,
    "followers": AgentFollowers,
    "watermark": BuilderWatermarkPage,
    "advertisement": AgentAdvertisement,
    "packages": AgentPackages,
    "subscription": AgentSubscription,
    "transaction-history": AgentTransactionHistory
  };

  const Component = componentMap[section] || BuilderDashboard;

  return (
    <Component
      params={params}
      notificationData={notificationData}
      allowedChatTabs={["received"]}
      defaultChatTab="received"
    />
  );
}

