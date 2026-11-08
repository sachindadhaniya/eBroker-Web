"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const AgentStories = dynamic(() => import("@/components/agent/AgentStories"), { ssr: false });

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
        title="Agent Stories | Square29"
        description="Visual listing stories and marketing teasers."
        pageName="agent-stories"
      />
      <Layout>
        <AgentStories  />
      </Layout>
    </div>
  );
}
