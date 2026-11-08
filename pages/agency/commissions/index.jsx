"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const PortalCommissionDesk = dynamic(() => import("@/components/portal/PortalCommissionDesk"), { ssr: false });

export default function AgencyCommissionsPage() {
  return (
    <div>
      <MetaData
        title="Commission Split & Payouts | Agency Portal"
        description="Commission splits, ledger and payouts across agency deals."
        pageName="agency-commissions"
      />
      <Layout>
        <PortalCommissionDesk role="agency" title="Agency Commission Split & Payout Desk" />
      </Layout>
    </div>
  );
}
