"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/builder-layout/BuilderLayout"), { ssr: false });
const BuilderKycPage = dynamic(() => import("@/components/builder/BuilderKycPage"), { ssr: false });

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
        title="KYC Compliance Vault | Square29"
        description="Sanctioned layout plans, title deeds, and bank approvals."
        pageName="builder-kyc"
      />
      <Layout>
        <BuilderKycPage  />
      </Layout>
    </div>
  );
}
