"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const BuilderWatermarkPage = dynamic(() => import("@/components/builder/BuilderWatermarkPage"), { ssr: false });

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
        description="Developer branding and watermark protection settings."
        pageName="builder-watermark"
      />
      <Layout>
        <BuilderWatermarkPage  />
      </Layout>
    </div>
  );
}
