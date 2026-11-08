"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const PortalCollectionDesk = dynamic(() => import("@/components/portal/PortalCollectionDesk"), { ssr: false });

export default function AgencyCollectionsPage() {
  return (
    <div>
      <MetaData
        title="Agency Collections & Demands | Square29"
        description="Track buyer payment progress and milestone schedules across agency bookings."
        pageName="agency-collections"
      />
      <Layout>
        <PortalCollectionDesk role="agency" title="Agency Client Payment Ledgers" />
      </Layout>
    </div>
  );
}

