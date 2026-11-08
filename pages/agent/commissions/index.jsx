"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const PortalCommissionDesk = dynamic(() => import("@/components/portal/PortalCommissionDesk"), { ssr: false });

export default function AgentCommissionsPage() {
  return (
    <div>
      <MetaData
        title="Agent Commissions & Earnings | Square29"
        description="Track your personal commission earnings, approval status, and payout disbursements."
        pageName="agent-commissions"
      />
      <Layout>
        <PortalCommissionDesk role="agent" title="My Brokerage & Earnings Desk" />
      </Layout>
    </div>
  );
}

