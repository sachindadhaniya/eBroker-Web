"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const AgentProfile = dynamic(() => import("@/components/agent/AgentProfile"), { ssr: false });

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
        title="Agent Profile | Square29"
        description="Agent personal profile and public credentials."
        pageName="agent-profile"
      />
      <Layout>
        <AgentProfile  />
      </Layout>
    </div>
  );
}
