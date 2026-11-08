"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyLeadsPage = dynamic(() => import("@/components/agency/AgencyLeadsPage"), { ssr: false });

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
        title="Shared Inquiries | Square29"
        description="Shared inbound inquiry CRM desk."
        pageName="agency-leads"
      />
      <Layout>
        <AgencyLeadsPage  />
      </Layout>
    </div>
  );
}
