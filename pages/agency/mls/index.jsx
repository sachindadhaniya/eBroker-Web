"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyMlsPage = dynamic(() => import("@/components/agency/AgencyMlsPage"), { ssr: false });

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
        title="Co-Broking MLS Exchange | Square29"
        description="B2B co-broking deal broadcast exchange."
        pageName="agency-mls"
      />
      <Layout>
        <AgencyMlsPage  />
      </Layout>
    </div>
  );
}
