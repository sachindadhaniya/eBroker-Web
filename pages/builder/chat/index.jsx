"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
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
        title="Messages / Live Chat | Square29"
        description="Customer messaging and live chat inbox."
        pageName="builder-chat"
      />
      <Layout>
        <AgentChat allowedChatTabs={["received"]} defaultChatTab="received" />
      </Layout>
    </div>
  );
}
