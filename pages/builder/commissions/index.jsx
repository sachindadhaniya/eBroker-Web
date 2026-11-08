"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const PortalCommissionDesk = dynamic(() => import("@/components/portal/PortalCommissionDesk"), { ssr: false });

export default function BuilderCommissionsPage() {
  return (
    <div>
      <MetaData
        title="Channel Partner Brokerage & Payouts | Builder Portal"
        description="1-tap commission approvals and NEFT/RTGS disbursement management for channel partners."
        pageName="builder-commissions"
      />
      <Layout>
        <PortalCommissionDesk role="builder" title="Brokerage & Channel Partner Payouts" />
      </Layout>
    </div>
  );
}

