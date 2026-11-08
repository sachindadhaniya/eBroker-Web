"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencySlaLeadsPage = dynamic(() => import("@/components/agency/AgencySlaLeadsPage"), { ssr: false });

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
        title="Inbound Leads (15m SLA) | Square29"
        description="15-minute SLA inbound leads desk with fleet dispatch."
        pageName="agency-sla-leads"
      />
      <Layout>
        <AgencySlaLeadsPage  />
      </Layout>
    </div>
  );
}
