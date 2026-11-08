"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const AgentSubscription = dynamic(() => import("@/components/agent/AgentSubscription"), { ssr: false });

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
        title="Developer Subscriptions | Square29"
        description="Active subscription plan details."
        pageName="builder-subscription"
      />
      <Layout>
        <AgentSubscription  />
      </Layout>
    </div>
  );
}
