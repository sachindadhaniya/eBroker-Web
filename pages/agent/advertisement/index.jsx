"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const AgentAdvertisement = dynamic(() => import("@/components/agent/AgentAdvertisement"), { ssr: false });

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
        title="My Advertisement | Square29"
        description="Listing advertisements and banners."
        pageName="agent-advertisement"
      />
      <Layout>
        <AgentAdvertisement  />
      </Layout>
    </div>
  );
}
