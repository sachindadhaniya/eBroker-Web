"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const AgentFollowers = dynamic(() => import("@/components/agent/AgentFollowers"), { ssr: false });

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
        title="Agent Followers | Square29"
        description="Client followers and audience reach."
        pageName="agent-followers"
      />
      <Layout>
        <AgentFollowers  />
      </Layout>
    </div>
  );
}
