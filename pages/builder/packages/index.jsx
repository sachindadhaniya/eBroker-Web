"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const AgentPackages = dynamic(() => import("@/components/agent/AgentPackages"), { ssr: false });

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
        title="Builder Enterprise Plans | Square29"
        description="Developer packages and subscription tiers."
        pageName="builder-packages"
      />
      <Layout>
        <AgentPackages  />
      </Layout>
    </div>
  );
}
