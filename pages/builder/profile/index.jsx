"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const BuilderProfilePage = dynamic(() => import("@/components/builder/BuilderProfilePage"), { ssr: false });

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
        title="Developer Profile | Square29"
        description="Corporate credentials and RERA license details."
        pageName="builder-profile"
      />
      <Layout>
        <BuilderProfilePage  />
      </Layout>
    </div>
  );
}
