"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const BuilderStoriesPage = dynamic(() => import("@/components/builder/BuilderStoriesPage"), { ssr: false });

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
        title="Developer Stories | Square29"
        description="Project visual walkthroughs and drone video teasers."
        pageName="builder-stories"
      />
      <Layout>
        <BuilderStoriesPage  />
      </Layout>
    </div>
  );
}
