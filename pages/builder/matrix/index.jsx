"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const BuilderMatrixPage = dynamic(() => import("@/components/builder/BuilderMatrixPage"), { ssr: false });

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
        title="Tower Stack Matrix | Square29"
        description="Visual tower stack inventory matrix."
        pageName="builder-matrix"
      />
      <Layout>
        <BuilderMatrixPage  />
      </Layout>
    </div>
  );
}
