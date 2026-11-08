"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-team-layout/BuilderTeamLayout"), { ssr: false });
const PortalQuoteDesk = dynamic(() => import("@/components/portal/PortalQuoteDesk"), { ssr: false });

export default function BuilderTeamQuotesPage() {
  return (
    <div>
      <MetaData
        title="Sales Quotes & Spot Discounts | Builder Team"
        description="Calculate unit cost sheets and submit discount requests for manager approval."
        pageName="builder-team-quotes"
      />
      <Layout>
        <PortalQuoteDesk role="builder-team" title="Team Sales Quotes & Cost Sheets" />
      </Layout>
    </div>
  );
}

