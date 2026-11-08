"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const BuilderFloorPlansPage = dynamic(() => import("@/components/builder/BuilderFloorPlansPage"), { ssr: false });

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
        title="Unit Floor Plans | Square29"
        description="2BHK/3BHK/4BHK architectural layouts."
        pageName="builder-floor-plans"
      />
      <Layout>
        <BuilderFloorPlansPage  />
      </Layout>
    </div>
  );
}
