"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agent-layout/VerticleLayout"), { ssr: false });
const AgentWatermarkSettings = dynamic(() => import("@/components/agent/AgentWatermarkSettings"), { ssr: false });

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
        title="Watermark Settings | Square29"
        description="Agent watermark protection branding."
        pageName="agent-watermark-settings"
      />
      <Layout>
        <AgentWatermarkSettings  />
      </Layout>
    </div>
  );
}
