"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyPropertiesPage = dynamic(() => import("@/components/agency/AgencyPropertiesPage"), { ssr: false });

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
        title="Fleet Properties | Square29"
        description="Centralized fleet listings across all agents."
        pageName="agency-properties"
      />
      <Layout>
        <AgencyPropertiesPage  />
      </Layout>
    </div>
  );
}
