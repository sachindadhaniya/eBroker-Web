"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const AddProperty = dynamic(() => import("@/components/agent/property/AddProperty"), { ssr: false });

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
        title="Post Unit / Property | Square29"
        description="Post new property listing or unit."
        pageName="builder-add-property"
      />
      <Layout>
        <AddProperty  />
      </Layout>
    </div>
  );
}
