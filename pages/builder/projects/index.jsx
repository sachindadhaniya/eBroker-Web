"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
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
        title="Master Projects | Square29"
        description="Development projects portfolio."
        pageName="builder-projects"
      />
      <Layout>
        <AgentProjects  />
      </Layout>
    </div>
  );
}
