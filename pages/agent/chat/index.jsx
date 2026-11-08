"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const AgentChat = dynamic(() => import("@/components/agent/AgentChat"), { ssr: false });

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
        title="Messages | Square29"
        description="Direct messages and live chat."
        pageName="agent-chat"
      />
      <Layout>
        <AgentChat allowedChatTabs={["received"]} defaultChatTab="received" />
      </Layout>
    </div>
  );
}
