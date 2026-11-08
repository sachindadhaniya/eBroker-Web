"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const PortalQuoteDesk = dynamic(() => import("@/components/portal/PortalQuoteDesk"), { ssr: false });

export default function BuilderQuotesPage() {
  return (
    <div>
      <MetaData
        title="Custom Quotations & Cost Sheets | Builder Portal"
        description="Generate unit cost sheets, approve spot discounts, and share official quotations."
        pageName="builder-quotes"
      />
      <Layout>
        <PortalQuoteDesk role="builder" title="Builder Quotation & Margin Desk" />
      </Layout>
    </div>
  );
}

