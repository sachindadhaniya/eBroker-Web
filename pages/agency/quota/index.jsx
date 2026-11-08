"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyQuotaPage = dynamic(() => import("@/components/agency/AgencyQuotaPage"), { ssr: false });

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
        title="Pooled Listing Quota | Square29"
        description="Corporate quota capacity and usage tracker."
        pageName="agency-quota"
      />
      <Layout>
        <AgencyQuotaPage  />
      </Layout>
    </div>
  );
}
