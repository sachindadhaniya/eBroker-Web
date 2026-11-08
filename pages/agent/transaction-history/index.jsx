"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const AgentTransactionHistory = dynamic(() => import("@/components/agent/AgentTransactionHistory"), { ssr: false });

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    return { props: {} };
  };
}
export const getServerSideProps = serverSidePropsFunction;

export default function Page() {
  return (
    <div>
      <MetaData
        title="Transaction History | Square29"
        description="Transaction history and payment records."
        pageName="agent-transaction-history"
      />
      <Layout>
        <AgentTransactionHistory  />
      </Layout>
    </div>
  );
}
