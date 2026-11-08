"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const PortalQuoteDesk = dynamic(() => import("@/components/portal/PortalQuoteDesk"), { ssr: false });

export default function AgentQuotesPage() {
  return (
    <div>
      <MetaData
        title="Agent Quotes & Cost Sheets | Square29"
        description="Generate official unit cost sheets and share directly with prospective buyers via WhatsApp."
        pageName="agent-quotes"
      />
      <Layout>
        <PortalQuoteDesk role="agent" title="Agent Quotation Desk" />
      </Layout>
    </div>
  );
}

