"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const PortalCollectionDesk = dynamic(() => import("@/components/portal/PortalCollectionDesk"), { ssr: false });

export default function BuilderCollectionsPage() {
  return (
    <div>
      <MetaData
        title="Collections & Milestone Demands | Builder Portal"
        description="Monitor CLP schedules, issue payment demands, and record customer installment receipts."
        pageName="builder-collections"
      />
      <Layout>
        <PortalCollectionDesk role="builder" title="Builder Collections & CLP Demands" />
      </Layout>
    </div>
  );
}

