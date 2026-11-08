"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-team-layout/BuilderTeamLayout"), { ssr: false });
const PortalCollectionDesk = dynamic(() => import("@/components/portal/PortalCollectionDesk"), { ssr: false });

export default function BuilderTeamCollectionsPage() {
  return (
    <div>
      <MetaData
        title="Collections & Installments | Builder Team"
        description="Track customer milestone payments and record collection receipts."
        pageName="builder-team-collections"
      />
      <Layout>
        <PortalCollectionDesk role="builder-team" title="Team Collections & Demand Ledger" />
      </Layout>
    </div>
  );
}

