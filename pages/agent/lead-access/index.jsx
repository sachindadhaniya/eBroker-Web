"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const AgentBuyerUnlocksPage = dynamic(() => import("@/components/agent/AgentBuyerUnlocksPage"), { ssr: false });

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
        title="Buyer Contact Unlocks | Square29"
        description="Verified buyer contact numbers and unlock desk."
        pageName="agent-lead-access"
      />
      <Layout>
        <AgentBuyerUnlocksPage  />
      </Layout>
    </div>
  );
}
