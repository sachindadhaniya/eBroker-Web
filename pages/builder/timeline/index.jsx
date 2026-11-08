"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const BuilderTimelinePage = dynamic(() => import("@/components/builder/BuilderTimelinePage"), { ssr: false });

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
        title="Construction Milestones | Square29"
        description="Civil engineering and construction stage tracker."
        pageName="builder-timeline"
      />
      <Layout>
        <BuilderTimelinePage  />
      </Layout>
    </div>
  );
}
