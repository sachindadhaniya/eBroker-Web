"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const PortalCollectionDesk = dynamic(() => import("@/components/portal/PortalCollectionDesk"), { ssr: false });

export default function AgentCollectionsPage() {
  return (
    <div>
      <MetaData
        title="Collections & Installments | Agent CRM"
        description="View payment milestone schedules and receipt status for attributed bookings."
        pageName="agent-collections"
      />
      <Layout>
        <PortalCollectionDesk role="agent" title="Client Installments & Collection Status" />
      </Layout>
    </div>
  );
}

