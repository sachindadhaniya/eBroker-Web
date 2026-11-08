"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const PortalQuoteDesk = dynamic(() => import("@/components/portal/PortalQuoteDesk"), { ssr: false });

export default function AgencyQuotesPage() {
  return (
    <div>
      <MetaData
        title="Agency Quotations & Pricing | Square29"
        description="Official developer quotes and approved cost sheets for agency buyers."
        pageName="agency-quotes"
      />
      <Layout>
        <PortalQuoteDesk role="agency" title="Agency Client Quotations" />
      </Layout>
    </div>
  );
}

