"use client";
import React from "react";
import MetaData from "@/components/meta/MetaData";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/agency-layout/AgencyLayout"), { ssr: false });
const AgencyBuyerUnlocksPage = dynamic(() => import("@/components/agency/AgencyBuyerUnlocksPage"), { ssr: false });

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
        title="Buyer Contact Unlocks | Square29"
        description="Verified buyer contact unlocks with pooled enterprise credits."
        pageName="agency-lead-access"
      />
      <Layout>
        <AgencyBuyerUnlocksPage  />
      </Layout>
    </div>
  );
}
