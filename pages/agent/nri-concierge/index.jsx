"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const AgentNriConciergePage = dynamic(() => import("@/components/agent/AgentNriConciergePage"), { ssr: false });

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
        title="NRI Video Concierge | Square29"
        description="Global video concierge property showings."
        pageName="agent-nri-concierge"
      />
      <Layout>
        <AgentNriConciergePage  />
      </Layout>
    </div>
  );
}
