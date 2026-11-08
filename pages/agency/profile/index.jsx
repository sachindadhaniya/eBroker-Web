"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyProfilePage = dynamic(() => import("@/components/agency/AgencyProfilePage"), { ssr: false });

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
        title="Brokerage Profile | Square29"
        description="Corporate agency credentials and RERA license."
        pageName="agency-profile"
      />
      <Layout>
        <AgencyProfilePage  />
      </Layout>
    </div>
  );
}
