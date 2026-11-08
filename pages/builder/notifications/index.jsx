"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const AgentNotifications = dynamic(() => import("@/components/agent/AgentNotifications"), { ssr: false });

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
        title="Developer Notifications | Square29"
        description="Real-time developer alerts and notifications."
        pageName="builder-notifications"
      />
      <Layout>
        <AgentNotifications  />
      </Layout>
    </div>
  );
}
