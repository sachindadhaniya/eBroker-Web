"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-team-layout/BuilderTeamLayout"), { ssr: false });
const PortalCommissionDesk = dynamic(() => import("@/components/portal/PortalCommissionDesk"), { ssr: false });

export default function BuilderTeamCommissionsPage() {
  return (
    <div>
      <MetaData
        title="Broker Commissions Ledger | Builder Team"
        description="Track broker partner commission approvals and disbursement records."
        pageName="builder-team-commissions"
      />
      <Layout>
        <PortalCommissionDesk role="builder-team" title="Team Broker Commissions Ledger" />
      </Layout>
    </div>
  );
}

