"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyBranchesPage = dynamic(() => import("@/components/agency/AgencyBranchesPage"), { ssr: false });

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
        title="Branch Offices | Square29"
        description="Multi-branch office locations."
        pageName="agency-branches"
      />
      <Layout>
        <AgencyBranchesPage  />
      </Layout>
    </div>
  );
}
