"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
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
        title="Advertisements | Square29"
        description="Featured listings and advertisements."
        pageName="agency-advertisement"
      />
      <Layout>
        <AgentAdvertisement  />
      </Layout>
    </div>
  );
}
