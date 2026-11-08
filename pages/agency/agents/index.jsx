"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyFleetPage = dynamic(() => import("@/components/agency/AgencyFleetPage"), { ssr: false });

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
        title="Fleet Agents Roster | Square29"
        description="Licensed agents operating under agency quota."
        pageName="agency-agents"
      />
      <Layout>
        <AgencyFleetPage  />
      </Layout>
    </div>
  );
}
