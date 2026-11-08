"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const AgencyLayout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyRoot = dynamic(() => import("@/components/agency/AgencyRoot"), { ssr: false });

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    return { props: {} };
  };
}
export const getServerSideProps = serverSidePropsFunction;

export default function AgencyCatchAllPage() {
  return (
    <div>
      <MetaData
        title="Agency Enterprise Portal | Square29"
        description="Manage pooled listing quota, agent fleet roster, branch offices, and agency-level CRM leads."
        keywords="agency dashboard, brokerage fleet, pooled quota, B2B MLS co-broking"
        pageName="agency"
      />
      <AgencyLayout>
        <AgencyRoot />
      </AgencyLayout>
    </div>
  );
}

