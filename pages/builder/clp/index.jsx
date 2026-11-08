"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const BuilderClpPage = dynamic(() => import("@/components/builder/BuilderClpPage"), { ssr: false });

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
        title="CLP Installment Plans | Square29"
        description="Construction linked payment schedule and demand notices."
        pageName="builder-clp"
      />
      <Layout>
        <BuilderClpPage  />
      </Layout>
    </div>
  );
}
