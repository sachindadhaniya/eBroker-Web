"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyWatermarkPage = dynamic(() => import("@/components/agency/AgencyWatermarkPage"), { ssr: false });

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
        title="Watermark Protection | Square29"
        description="Agency watermark protection settings."
        pageName="agency-watermark"
      />
      <Layout>
        <AgencyWatermarkPage  />
      </Layout>
    </div>
  );
}
