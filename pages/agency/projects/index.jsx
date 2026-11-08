"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgentProjects = dynamic(() => import("@/components/agent/AgentProjects"), { ssr: false });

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
        title="Agency Projects | Square29"
        description="Agency development projects portfolio."
        pageName="agency-projects"
      />
      <Layout>
        <AgentProjects  />
      </Layout>
    </div>
  );
}
